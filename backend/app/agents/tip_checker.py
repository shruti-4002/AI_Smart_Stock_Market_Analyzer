import json
import base64
from typing import List
from tavily import TavilyClient
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage

from app.config import settings
from app.schemas.tip_checker import ExtractedTipData, ScamFlagItem, ClaimVerificationResult, SourceItem


def get_tavily_client():
    return TavilyClient(api_key=settings.TAVILY_API_KEY)


def get_gemini_vision_model():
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


async def extract_tip_from_image(image_bytes: bytes, mime_type: str) -> ExtractedTipData:
    image_b64 = base64.b64encode(image_bytes).decode("utf-8")
    llm = get_gemini_vision_model()

    prompt = """Analyze this stock tip screenshot (WhatsApp, Telegram, social media, or financial advisory).
Extract:
1. company_name (if mentioned)
2. ticker (if mentioned)
3. extracted_claims (list of specific factual, earnings, order, promoter, or price claims made)
4. scam_flags (list of potential scam / manipulation patterns: "Guaranteed Return", "False Urgency / FOMO", "Claimed Insider News", or "Unrealistic Target Price", each with category, matched_phrase, reason)

Return strict JSON with keys:
- company_name (string or null)
- ticker (string or null)
- extracted_claims (array of strings)
- scam_flags (array of objects with keys: category, matched_phrase, reason)
"""
    message = HumanMessage(
        content=[
            {"type": "text", "text": prompt},
            {
                "type": "image_url",
                "image_url": f"data:{mime_type};base64,{image_b64}"
            }
        ]
    )

    try:
        response = llm.invoke([message])
        content = _extract_text(response)
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        data = json.loads(content)
        return ExtractedTipData(**data)
    except Exception as e:
        return ExtractedTipData(
            company_name=None,
            ticker=None,
            extracted_claims=["Could not parse claims automatically from image."],
            scam_flags=[ScamFlagItem(category="Parsing Error", matched_phrase="N/A", reason=str(e))]
        )


def verify_claims_service(company_name: str, claims: List[str]) -> List[ClaimVerificationResult]:
    tavily = get_tavily_client()
    llm = get_gemini_vision_model()
    results = []

    for claim in claims:
        try:
            search_query = f"{company_name} {claim} NSE BSE India news financial results"
            search_res = tavily.search(query=search_query, max_results=3, include_raw_content=False)
            raw_results = search_res.get("results", [])

            valid_sources = []
            sources_text = ""
            for r in raw_results:
                url = r.get("url")
                if url and url.startswith("http"):
                    valid_sources.append(SourceItem(title=r.get("title", "Source"), url=url, date=r.get("published_date")))
                    sources_text += f"- Title: {r.get('title')} | URL: {url} | Content: {r.get('content')}\n"

            if not valid_sources:
                results.append(ClaimVerificationResult(
                    claim=claim,
                    status="Cannot verify",
                    explanation="No verified live web evidence found matching this claim.",
                    sources=[]
                ))
                continue

            prompt = f"""Verify the following stock claim about company '{company_name}':
Claim: "{claim}"

Grounding Sources:
{sources_text}

Determine whether the claim is Supported, Not supported, or Cannot verify based strictly on the sources above.
Provide a factual, neutral explanation. Never give buy/sell/hold recommendations or target prices.

Return strict JSON with keys:
- status ("Supported" | "Not supported" | "Cannot verify")
- explanation (string summary)
"""
            response = llm.invoke([HumanMessage(content=prompt)])
            content = _extract_text(response)
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()

            data = json.loads(content)
            results.append(ClaimVerificationResult(
                claim=claim,
                status=data.get("status", "Cannot verify"),
                explanation=data.get("explanation", ""),
                sources=valid_sources
            ))
        except Exception as e:
            results.append(ClaimVerificationResult(
                claim=claim,
                status="Cannot verify",
                explanation=f"Error verifying claim: {str(e)}",
                sources=[]
            ))

    return results