"""
Epiderma - Application Configuration (Supabase edition)
FIXED: DISEASE_CLASSES now match training notebook class order.
"""

from pathlib import Path
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── Application ────────────────────────────────────────────────────────────
    APP_NAME: str = "Epiderma"
    APP_ENV: str = "development"
    DEBUG: bool = True
    API_VERSION: str = "v1"

    # ── Supabase ──────────────────────────────────────────────────────────────
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    SUPABASE_JWT_SECRET: str = ""

    # ── CORS ──────────────────────────────────────────────────────────────────
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:80",
        "http://127.0.0.1:5173",
    ]

    # ── Rate Limiting ─────────────────────────────────────────────────────────
    RATE_LIMIT_CALLS: int = 100
    RATE_LIMIT_PERIOD: int = 60

    # ── File Storage ──────────────────────────────────────────────────────────
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    UPLOAD_DIR: str = "uploads"
    REPORT_DIR: str = "reports"
    GRADCAM_DIR: str = "gradcam"
    LOG_DIR: str = "logs"
    MAX_UPLOAD_SIZE_MB: int = 10
    ALLOWED_IMAGE_TYPES: List[str] = ["image/jpeg", "image/png", "image/webp"]

    # ── AI Model ──────────────────────────────────────────────────────────────
    MODEL_PATH: str = "models/model.pth"
    MODEL_INPUT_SIZE: int = 384  # tf_efficientnetv2_b3 — confirmed from notebook cell 39
    MODEL_VERSION: str = "1.0.0"
    GRADCAM_LAYER: str = "blocks.5"
    CONFIDENCE_THRESHOLD: float = 0.5

    # ── CORRECT Disease Classes ───────────────────────────────────────────────
    # Order confirmed from training notebook:
    # sorted(os.listdir(DATA_DIR)) = ['AK','BCC','BKL','DF','MEL','NV','SCC','VASC']
    # idx 0=AK, 1=BCC, 2=BKL, 3=DF, 4=MEL, 5=NV, 6=SCC, 7=VASC
    DISEASE_CLASSES: List[str] = [
        "Actinic Keratosis",       # idx 0 — AK
        "Basal Cell Carcinoma",    # idx 1 — BCC
        "Benign Keratosis",        # idx 2 — BKL
        "Dermatofibroma",          # idx 3 — DF
        "Melanoma",                # idx 4 — MEL
        "Nevus",                   # idx 5 — NV
        "Squamous Cell Carcinoma", # idx 6 — SCC
        "Vascular Lesion",         # idx 7 — VASC
    ]

    HIGH_RISK_CLASSES: List[str] = [
        "Melanoma",
        "Basal Cell Carcinoma",
        "Squamous Cell Carcinoma",
        "Actinic Keratosis",
    ]
    MEDIUM_RISK_CLASSES: List[str] = ["Benign Keratosis", "Dermatofibroma"]
    LOW_RISK_CLASSES:    List[str] = ["Nevus", "Vascular Lesion"]

    # ── Report ────────────────────────────────────────────────────────────────
    REPORT_BASE_URL: str = "http://localhost:8000"

    # ── Pagination ────────────────────────────────────────────────────────────
    DEFAULT_PAGE_SIZE: int = 20
    MAX_PAGE_SIZE:     int = 100

    def get_risk_level(self, class_name: str) -> str:
        if class_name in self.HIGH_RISK_CLASSES:
            return "high"
        if class_name in self.MEDIUM_RISK_CLASSES:
            return "medium"
        return "low"


settings = Settings()
