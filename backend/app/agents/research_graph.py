import json
from typing import Dict, Any
from tavily import TavilyClient
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage
from langgraph.graph import StateGraph, END

from app.config import settings, SCORING_CONFIG
from app.schemas.research import ResearchState, CompanyResolution, ClaimItem, FinancialMetric


def get_tavily_client():
    return TavilyClient(api_key=settings.TAVILY_API_KEY)


def get_gemini_model():
    return ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=settings.GEMINI_API_KEY,
        temperature=0.1
    )


def _extract_text(response) -> str:
    content = getattr(response, "content", "")
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        parts = []
        for block in content:
            if isinstance(block, str):
                parts.append(block)
            elif isinstance(block, dict):
                if block.get("type") == "text" or ("type" not in block and "text" in block):
                    parts.append(block.get("text", ""))
        return "\n".join(parts).strip()
    return str(content).strip()


def confirm_company_node(state: ResearchState) -> Dict[str, Any]:
    query = state.query
    tavily = get_tavily_client()
    try:
        search_res = tavily.search(query=f"NSE BSE listed company {query} ticker financial results", max_results=3)
        snippets = "\n".join([r.get("content", "") for r in search_res.get("results", [])])

        llm = get_gemini_model()
        prompt = f"""Identify the exact Indian listed company, NSE/BSE ticker, exchange, and sector for query: '{query}'.
Search snippets:
{snippets}

Return strict JSON with keys: company_name, ticker, exchange, sector, is_valid (boolean), reason.
If not found or not a valid listed Indian company, set is_valid to false."""

        response = llm.invoke([HumanMessage(content=prompt)])
        content = _extract_text(response)
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        data = json.loads(content)
        return {"company": CompanyResolution(**data)}
    except Exception as e:
        return {
            "error": f"Error confirming company: {str(e)}",
            "company": CompanyResolution(
                company_name=query,
                ticker="UNKNOWN",
                exchange="NSE",
                sector="Unknown",
                is_valid=False,
                reason=str(e)
            )
        }


def financials_node(state: ResearchState) -> Dict[str, Any]:
    if not state.company or not state.company.is_valid:
        return {"raw_financials": []}
    tavily = get_tavily_client()
    query = f"{state.company.company_name} {state.company.ticker} quarterly annual financial results revenue profit ROE debt equity"
    try:
        res = tavily.search(query=query, max_results=4, include_raw_content=False)
        return {"raw_financials": res.get("results", [])}
    except Exception:
        return {"raw_financials": []}


def news_node(state: ResearchState) -> Dict[str, Any]:
    if not state.company or not state.company.is_valid:
        return {"raw_news": []}
    tavily = get_tavily_client()
    query = f"{state.company.company_name} {state.company.ticker} corporate announcements earnings orders news 2025 2026"
    try:
        res = tavily.search(query=query, max_results=4, include_raw_content=False)
        return {"raw_news": res.get("results", [])}
    except Exception:
        return {"raw_news": []}


def risks_node(state: ResearchState) -> Dict[str, Any]:
    if not state.company or not state.company.is_valid:
        return {"raw_risks": []}
    tavily = get_tavily_client()
    query = f"{state.company.company_name} {state.company.ticker} debt concerns promoter pledge regulatory actions litigation risks"
    try:
        res = tavily.search(query=query, max_results=4, include_raw_content=False)
        return {"raw_risks": res.get("results", [])}
    except Exception:
        return {"raw_risks": []}


def fact_check_node(state: ResearchState) -> Dict[str, Any]:
    if not state.company or not state.company.is_valid:
        return {"verdict": "Not enough data"}

    valid_urls = set()
    all_raw = state.raw_financials + state.raw_news + state.raw_risks
    for item in all_raw:
        url = item.get("url")
        if url and url.startswith("http"):
            valid_urls.add(url)

    llm = get_gemini_model()
    sources_text = "\n".join([f"- URL: {r.get('url')} | Title: {r.get('title')} | Content: {r.get('content')}" for r in all_raw])

    prompt = f"""Extract verified financial metrics, positives, concerns, and overview for {state.company.company_name} ({state.company.ticker}) based ONLY on the provided sources below.
CRITICAL COMPLIANCE:
1. NEVER include buy/sell/hold recommendations or target prices.
2. Every extracted claim/metric MUST cite one of the exact source URLs provided.
3. If data is missing, do not invent.

Sources:
{sources_text}

Return strict JSON with keys:
- overview (string summary)
- structured_metrics (list of objects with: metric_name, value, period, source_url, date)
- claims (list of objects with: claim, source_url, date, category ["financial", "news", "risk"])
- positives (list of 3 string bullet points)
- concerns (list of 3 string bullet points)
"""
    try:
        response = llm.invoke([HumanMessage(content=prompt)])
        content = _extract_text(response)
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        data = json.loads(content)
        structured_metrics = []
        for m in data.get("structured_metrics", []):
            url = m.get("source_url", "")
            if url in valid_urls:
                structured_metrics.append(FinancialMetric(**m))

        verified_claims = []
        for c in data.get("claims", []):
            url = c.get("source_url", "")
            text = c.get("claim", "").lower()
            if url in valid_urls and not any(forbidden in text for forbidden in ["buy", "sell", "hold", "target price", "recommendation"]):
                verified_claims.append(ClaimItem(**c))

        return {
            "overview": data.get("overview", ""),
            "top_positives": data.get("positives", []),
            "top_concerns": data.get("concerns", []),
            "structured_metrics": structured_metrics,
            "verified_claims": verified_claims,
        }
    except Exception as e:
        return {"error": f"Fact check error: {str(e)}"}


def python_scorer_node(state: ResearchState) -> Dict[str, Any]:
    if not state.company or not state.company.is_valid:
        return {"score": 0.0, "verdict": "Not enough data"}

    unique_sources = set(m.source_url for m in state.structured_metrics).union(set(c.source_url for c in state.verified_claims))
    min_sources = SCORING_CONFIG["thresholds"]["min_verified_sources"]

    if len(unique_sources) < min_sources or len(state.structured_metrics) == 0:
        return {"score": 25.0, "verdict": "Not enough data"}

    score = 50.0
    score += len(state.top_positives) * 8.0
    score -= len(state.top_concerns) * 6.0
    score = max(0.0, min(100.0, score))
    final_score = round(score, 1)

    strong_min = SCORING_CONFIG["thresholds"]["strong_score_min"]
    mixed_min = SCORING_CONFIG["thresholds"]["mixed_score_min"]

    if final_score >= strong_min:
        verdict = "Strong"
    elif final_score >= mixed_min:
        verdict = "Mixed"
    else:
        verdict = "Weak"

    return {"score": final_score, "verdict": verdict}


def build_research_graph():
    workflow = StateGraph(ResearchState)

    workflow.add_node("confirm_company", confirm_company_node)
    workflow.add_node("financials", financials_node)
    workflow.add_node("news", news_node)
    workflow.add_node("risks", risks_node)
    workflow.add_node("fact_check", fact_check_node)
    workflow.add_node("python_scorer", python_scorer_node)

    workflow.set_entry_point("confirm_company")

    workflow.add_edge("confirm_company", "financials")
    workflow.add_edge("confirm_company", "news")
    workflow.add_edge("confirm_company", "risks")

    workflow.add_edge("financials", "fact_check")
    workflow.add_edge("news", "fact_check")
    workflow.add_edge("risks", "fact_check")

    workflow.add_edge("fact_check", "python_scorer")
    workflow.add_edge("python_scorer", END)

    return workflow.compile()