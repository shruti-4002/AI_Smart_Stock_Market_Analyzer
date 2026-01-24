import math
import time
import yfinance as yf
from typing import List, Dict, Any

# Cache for ticker quotes to ensure fast response and avoid rate limits
_TICKER_CACHE = {
    "timestamp": 0.0,
    "data": []
}

CACHE_TTL = 300  # 5 minutes

TICKER_LIST = [
    {"symbol": "^NSEI", "name": "NIFTY 50", "display": "NIFTY 50"},
    {"symbol": "^BSESN", "name": "SENSEX", "display": "SENSEX"},
    {"symbol": "RELIANCE.NS", "name": "Reliance Industries", "display": "RELIANCE"},
    {"symbol": "TCS.NS", "name": "Tata Consultancy Services", "display": "TCS"},
    {"symbol": "HDFCBANK.NS", "name": "HDFC Bank", "display": "HDFCBANK"},
    {"symbol": "INFY.NS", "name": "Infosys", "display": "INFY"},
    {"symbol": "ICICIBANK.NS", "name": "ICICI Bank", "display": "ICICIBANK"},
    {"symbol": "SBIN.NS", "name": "State Bank of India", "display": "SBIN"},
    {"symbol": "BHARTIARTL.NS", "name": "Bharti Airtel", "display": "BHARTIARTL"},
    {"symbol": "LT.NS", "name": "Larsen & Toubro", "display": "LT"},
]


def get_live_tickers() -> List[Dict[str, Any]]:
    global _TICKER_CACHE
    now = time.time()
    if _TICKER_CACHE["data"] and (now - _TICKER_CACHE["timestamp"] < CACHE_TTL):
        return _TICKER_CACHE["data"]

    results = []
    for item in TICKER_LIST:
        try:
            ticker = yf.Ticker(item["symbol"])
            hist = ticker.history(period="5d").dropna(subset=["Close"])
            if not hist.empty and len(hist) >= 1:
                latest_close = float(hist["Close"].iloc[-1])
                prev_close = float(hist["Close"].iloc[-2]) if len(hist) >= 2 else latest_close

                if math.isnan(latest_close) or math.isinf(latest_close):
                    continue
                if math.isnan(prev_close) or math.isinf(prev_close) or prev_close == 0:
                    prev_close = latest_close

                change_pct = ((latest_close - prev_close) / prev_close) * 100 if prev_close else 0.0
                if math.isnan(change_pct) or math.isinf(change_pct):
                    change_pct = 0.0

                results.append({
                    "symbol": item["display"],
                    "name": item["name"],
                    "price": round(latest_close, 2),
                    "change_pct": round(change_pct, 2)
                })
        except Exception:
            # Skip gracefully if symbol fails
            continue

    if results:
        _TICKER_CACHE["timestamp"] = now
        _TICKER_CACHE["data"] = results

    return results if results else _TICKER_CACHE["data"]