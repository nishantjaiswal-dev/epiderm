"""
Epiderma — FastAPI Application (Supabase edition)
"""

import logging
import sys
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from config.settings import settings
from middleware.rate_limiter import RateLimitMiddleware
from middleware.security import SecurityHeadersMiddleware
from middleware.logging import RequestLoggingMiddleware
from core.model_loader import ModelLoader

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Epiderma (Supabase edition)...")
    for d in [settings.UPLOAD_DIR, settings.REPORT_DIR, settings.GRADCAM_DIR, settings.LOG_DIR]:
        Path(d).mkdir(parents=True, exist_ok=True)
    model_loader = ModelLoader()
    app.state.model_loader = model_loader
    if model_loader.load_model():
        logger.info("AI model loaded.")
    else:
        logger.warning("model.pth not found — predictions unavailable.")
    logger.info("Epiderma ready.")
    yield
    logger.info("Shutting down...")


app = FastAPI(
    title="Epiderma API",
    description="AI Skin Cancer Detection — Educational Use Only",
    version=settings.API_VERSION,
    docs_url="/api/docs" if settings.DEBUG else None,
    redoc_url=None,
    openapi_url="/api/openapi.json" if settings.DEBUG else None,
    lifespan=lifespan,
)

# ── CORS must be first middleware ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:80", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)

# ── Other middleware after CORS ───────────────────────────────────────────────
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(RateLimitMiddleware, calls=settings.RATE_LIMIT_CALLS, period=settings.RATE_LIMIT_PERIOD)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(SecurityHeadersMiddleware)

# ── Static files ──────────────────────────────────────────────────────────────
for mount_path, dir_name in [
    ("/uploads", settings.UPLOAD_DIR),
    ("/reports", settings.REPORT_DIR),
    ("/gradcam", settings.GRADCAM_DIR),
]:
    Path(dir_name).mkdir(parents=True, exist_ok=True)
    app.mount(mount_path, StaticFiles(directory=dir_name), name=dir_name)

# ── Routers ───────────────────────────────────────────────────────────────────
from api.routers.health import router as health_router
from api.routers.auth import router as auth_router
from api.routers.predictions import router as predictions_router
from api.routers.history import router as history_router
from api.routers.reports import router as reports_router
from api.routers.profile import router as profile_router
from api.routers.settings import router as settings_router
from api.routers.admin import router as admin_router

PREFIX = f"/api/{settings.API_VERSION}"
app.include_router(health_router,       prefix=PREFIX,                  tags=["Health"])
app.include_router(auth_router,         prefix=f"{PREFIX}/auth",        tags=["Auth"])
app.include_router(predictions_router,  prefix=f"{PREFIX}/predictions", tags=["Predictions"])
app.include_router(history_router,      prefix=f"{PREFIX}/history",     tags=["History"])
app.include_router(reports_router,      prefix=f"{PREFIX}/reports",     tags=["Reports"])
app.include_router(profile_router,      prefix=f"{PREFIX}/profile",     tags=["Profile"])
app.include_router(settings_router,     prefix=f"{PREFIX}/settings",    tags=["Settings"])
app.include_router(admin_router,        prefix=f"{PREFIX}/admin",       tags=["Admin"])


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled: %s", exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"error": "internal_server_error", "message": str(exc)},
    )


@app.get("/", include_in_schema=False)
async def root():
    return {"name": "Epiderma API", "version": settings.API_VERSION, "backend": "Supabase"}