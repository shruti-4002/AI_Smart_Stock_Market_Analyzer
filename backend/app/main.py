from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.config import settings
from app.services.ticker_service import get_live_tickers
from app.schemas.research import ResearchRequest, ResearchResponse, ResearchState
from app.agents.research_graph import build_research_graph
from app.schemas.tip_checker import VerifyTipRequest, VerifyTipResponse
from app.agents.tip_checker import extract_tip_from_image, verify_claims_service

app = FastAPI(title="Indian Stock Research & Due Diligence Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class IpoAskRequest(BaseModel):
    doc_id: str
    question: str


@app.get("/")
def read_root():
    return {"message": "Indian Stock Research & Due Diligence Assistant API"}


@app.get("/ticker")
def read_ticker():
    try:
        tickers = get_live_tickers()
        return {"tickers": tickers}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/research", response_model=ResearchResponse)
def run_research(payload: ResearchRequest):
    if not settings.GEMINI_API_KEY or not settings.TAVILY_API_KEY:
        raise HTTPException(
            status_code=400,
            detail="API keys (GEMINI_API_KEY and TAVILY_API_KEY) are not configured in backend/.env"
        )
    try:
        graph = build_research_graph()
        initial_state = ResearchState(query=payload.query)
        final_state_raw = graph.invoke(initial_state)

        if isinstance(final_state_raw, dict):
            state = ResearchState(**final_state_raw)
        else:
            state = final_state_raw

        if not state.company or not state.company.is_valid:
            raise HTTPException(
                status_code=404,
                detail=f"Could not confirm valid Indian listed company for query: '{payload.query}'. Reason: {state.company.reason if state.company else 'Not found'}"
            )

        sources_dict = {}
        for m in state.structured_metrics:
            if m.source_url:
                sources_dict[m.source_url] = m.date
        for c in state.verified_claims:
            if c.source_url:
                sources_dict[c.source_url] = c.date

        verified_sources = [{"url": url, "date": date} for url, date in sources_dict.items()]

        return ResearchResponse(
            company_name=state.company.company_name,
            ticker=state.company.ticker,
            exchange=state.company.exchange,
            sector=state.company.sector,
            overview=state.overview,
            score=state.score,
            verdict=state.verdict,
            top_positives=state.top_positives,
            top_concerns=state.top_concerns,
            structured_metrics=state.structured_metrics,
            verified_sources=verified_sources
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/tip-check/extract")
async def tip_check_extract(file: UploadFile = File(...)):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=400, detail="GEMINI_API_KEY is not configured in backend/.env")

    contents = await file.read()
    mime_type = file.content_type or "image/jpeg"

    # Process strictly in memory, never save to disk
    extracted = await extract_tip_from_image(contents, mime_type)
    return extracted


@app.post("/tip-check/verify", response_model=VerifyTipResponse)
def tip_check_verify(payload: VerifyTipRequest):
    if not settings.TAVILY_API_KEY or not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=400, detail="API keys are not configured in backend/.env")

    try:
        results = verify_claims_service(payload.company_name, payload.claims)
        return VerifyTipResponse(
            company_name=payload.company_name,
            results=results
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ipo/upload")
async def ipo_upload(file: UploadFile = File(...)):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=400, detail="GEMINI_API_KEY is not configured in backend/.env")

    contents = await file.read()
    filename = file.filename or "document.pdf"

    try:
        from app.services.ipo_rag import upload_and_analyze_ipo
        analysis = upload_and_analyze_ipo(contents, filename)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ipo/ask")
def ipo_ask(payload: IpoAskRequest):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=400, detail="GEMINI_API_KEY is not configured in backend/.env")

    try:
        from app.services.ipo_rag import ask_ipo_question
        answer = ask_ipo_question(payload.doc_id, payload.question)
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))