from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class ScamFlagItem(BaseModel):
    category: str
    matched_phrase: str
    reason: str

class ExtractedTipData(BaseModel):
    company_name: Optional[str] = None
    ticker: Optional[str] = None
    extracted_claims: List[str] = Field(default_factory=list)
    scam_flags: List[ScamFlagItem] = Field(default_factory=list)

class VerifyTipRequest(BaseModel):
    company_name: str
    claims: List[str]

class SourceItem(BaseModel):
    title: str
    url: str
    date: Optional[str] = None

class ClaimVerificationResult(BaseModel):
    claim: str
    status: str  # "Supported" | "Not supported" | "Cannot verify"
    explanation: str
    sources: List[SourceItem] = Field(default_factory=list)

class VerifyTipResponse(BaseModel):
    company_name: str
    results: List[ClaimVerificationResult]
    compliance_notice: str = "Disclaimer: Factual verification only. Never give buy/sell/hold recommendations or target prices."
