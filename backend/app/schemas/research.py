from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class ResearchRequest(BaseModel):
    query: str

class CompanyResolution(BaseModel):
    company_name: str
    ticker: str
    exchange: str
    sector: str
    is_valid: bool
    reason: Optional[str] = None

class FinancialMetric(BaseModel):
    metric_name: str
    value: str
    period: str
    source_url: str
    date: str

class ClaimItem(BaseModel):
    claim: str
    source_url: str
    date: str
    category: str  # "financial", "news", "risk"

class ResearchState(BaseModel):
    query: str
    company: Optional[CompanyResolution] = None
    raw_financials: List[Dict[str, Any]] = Field(default_factory=list)
    raw_news: List[Dict[str, Any]] = Field(default_factory=list)
    raw_risks: List[Dict[str, Any]] = Field(default_factory=list)
    verified_claims: List[ClaimItem] = Field(default_factory=list)
    structured_metrics: List[FinancialMetric] = Field(default_factory=list)
    top_positives: List[str] = Field(default_factory=list)
    top_concerns: List[str] = Field(default_factory=list)
    score: float = 0.0
    verdict: str = "Not enough data"
    overview: str = ""
    error: Optional[str] = None

class ResearchResponse(BaseModel):
    company_name: str
    ticker: str
    exchange: str
    sector: str
    overview: str
    score: float
    verdict: str
    top_positives: List[str]
    top_concerns: List[str]
    structured_metrics: List[FinancialMetric]
    verified_sources: List[Dict[str, str]]
    compliance_notice: str = "Disclaimer: Never give buy/sell/hold recommendations or target prices of our own. All claims are grounded in verified sources."
