"""Epiderma — Health & Model Info Endpoints"""

from datetime import datetime, timezone
from fastapi import APIRouter, Request
from config.settings import settings

router = APIRouter()


@router.get("/health")
async def health_check(request: Request):
    loader = getattr(request.app.state, "model_loader", None)
    is_loaded = loader.is_loaded if loader else False
    return {
        "status": "operational" if is_loaded else "degraded",
        "version": settings.API_VERSION,
        "model_loaded": is_loaded,
        "model_version": settings.MODEL_VERSION if is_loaded else None,
        "supported_classes": settings.DISEASE_CLASSES,
        "environment": settings.APP_ENV,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/model-info")
async def model_info(request: Request):
    loader = getattr(request.app.state, "model_loader", None)
    is_loaded = loader.is_loaded if loader else False
    device = str(loader.device) if loader else "cpu"
    return {
        "model_version": settings.MODEL_VERSION,
        "supported_classes": settings.DISEASE_CLASSES,
        "input_size": settings.MODEL_INPUT_SIZE,
        "is_loaded": is_loaded,
        "device": device,
    }


@router.get("/version")
async def version():
    return {
        "api_version": settings.API_VERSION,
        "app_name": settings.APP_NAME,
        "backend": "Supabase",
        "disclaimer": "Educational tool only — not a medical device.",
    }
