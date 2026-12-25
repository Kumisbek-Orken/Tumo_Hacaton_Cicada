from pathlib import Path
from datetime import date
import os

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DB = DATA / "app.db"
TODAY = date(2026, 12, 22)
FREEZE_WINDOW = date(2026, 12, 8), date(2026, 12, 21)
SESSION_TTL_HOURS = 24
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "0") == "1"
