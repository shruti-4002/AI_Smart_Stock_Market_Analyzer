import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    GEMINI_API_KEY: str = ""
    TAVILY_API_KEY: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()


SCORING_CONFIG = {
    "weights": {
        "revenue_growth_yoy": 0.25,
        "profit_growth_yoy": 0.25,
        "roe": 0.25,
        "debt_to_equity": 0.25
    },
    "thresholds": {
        "strong_score_min": 70.0,
        "mixed_score_min": 40.0,
        "min_verified_sources": 3
    }
}
