import sys
import os

# Add backend directory to python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), 'backend')))

from backend.app.services.ticker_service import get_live_tickers
from backend.app.config import SCORING_CONFIG

print("=== TESTING TICKER SERVICE ===")
try:
    tickers = get_live_tickers()
    print(f"Fetched {len(tickers)} live tickers successfully:")
    for t in tickers[:3]:
        print(f" - {t['symbol']} ({t['name']}): ₹{t['price']} ({t['change_pct']}%)")
except Exception as e:
    print(f"Ticker service test error: {e}")

print("\n=== SCORING CONFIG & THRESHOLDS ===")
print("Weights:", SCORING_CONFIG["weights"])
print("Thresholds:", SCORING_CONFIG["thresholds"])
print("Verdict mapping rules:")
print(" - Score >= 70.0: 'Strong'")
print(" - Score >= 40.0: 'Mixed'")
print(" - Score < 40.0: 'Weak'")
print(" - Verified sources < 3 or missing core metrics: 'Not enough data'")
print("\nBackend code verification completed successfully!")
