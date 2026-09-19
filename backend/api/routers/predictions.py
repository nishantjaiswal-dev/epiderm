"""
Epiderma — Predictions Router (Supabase + fixed Grad-CAM)
"""

import logging
import time
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, File, status
from core.dependencies import get_current_user
from core.model_loader import ModelLoader
from core.supabase_client import get_supabase_admin
from config.settings import settings
from gradcam.gradcam_service import GradCAMService
from utils.disease_info import get_disease_info
from utils.image_utils import validate_and_read_image, compute_image_hash

logger = logging.getLogger(__name__)
router = APIRouter()

DISCLAIMER = (
    "Epiderma is an AI educational assistant only. "
    "It is NOT a medical diagnostic tool. Always consult a qualified dermatologist."
)


def _get_loader(request: Request) -> ModelLoader:
    loader = getattr(request.app.state, "model_loader", None)
    if loader is None or not loader.is_loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The AI model is not currently available. "
                   "Place model.pth in backend/models/ and restart.",
        )
    return loader


@router.post("/analyze", status_code=status.HTTP_201_CREATED)
async def analyze_image(
    request:      Request,
    file:         UploadFile = File(...),
    current_user: dict       = Depends(get_current_user),
) -> dict:
    loader = _get_loader(request)

    # 1. Validate image
    raw_bytes, pil_image = await validate_and_read_image(file)

    # 2. Save original
    scan_id = str(uuid.uuid4())
    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    img_hash        = compute_image_hash(raw_bytes)
    ext             = Path(file.filename or "upload.jpg").suffix.lower() or ".jpg"
    stored_filename = f"{scan_id}_{img_hash[:16]}{ext}"
    (upload_dir / stored_filename).write_bytes(raw_bytes)

    # 3. Preprocess + inference
    tensor = loader.preprocess(pil_image)
    t0     = time.perf_counter()
    result = loader.predict(tensor)
    inference_ms = (time.perf_counter() - t0) * 1000

    # 4. Grad-CAM — pass class name + confidence for figure label
    target_idx = settings.DISEASE_CLASSES.index(result["predicted_class"])
    gradcam_svc = GradCAMService(loader.model)
    heatmap_url, overlay_url, figure_url = gradcam_svc.generate_and_save(
        input_tensor     = tensor,
        original_image   = pil_image,
        target_class_idx = target_idx,
        class_name       = result["predicted_class"],
        confidence       = result["confidence"],
        scan_id          = scan_id,
    )

    # 5. Store in Supabase
    width, height = pil_image.size
    admin = get_supabase_admin()
    admin.table("scan_records").insert({
        "id":                scan_id,
        "user_id":           current_user["id"],
        "original_filename": file.filename or "upload.jpg",
        "stored_filename":   stored_filename,
        "image_path":        f"/uploads/{stored_filename}",
        "image_size_bytes":  len(raw_bytes),
        "image_width":       width,
        "image_height":      height,
        "predicted_class":   result["predicted_class"],
        "confidence":        result["confidence"],
        "risk_level":        result["risk_level"],
        "probabilities":     result["probabilities"],
        "top_predictions":   result["top_predictions"],
        "inference_time_ms": round(inference_ms, 2),
        "model_version":     result["model_version"],
        "gradcam_path":      heatmap_url,
        "gradcam_overlay_path": overlay_url,
        "gradcam_figure_path":  figure_url,
        "status":            "completed",
    }).execute()

    disease_info = get_disease_info(result["predicted_class"])

    return {
        "scan_id":    scan_id,
        "status":     "completed",
        "disclaimer": DISCLAIMER,
        "image": {
            "filename":          file.filename,
            "original_url":      f"/uploads/{stored_filename}",
            "gradcam_heatmap_url": heatmap_url,
            "gradcam_overlay_url": overlay_url,
            "gradcam_figure_url":  figure_url,
        },
        "prediction": {
            **result,
            "inference_time_ms": round(inference_ms, 2),
        },
        "disease_info": disease_info,
        "created_at":   time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }


@router.get("/{scan_id}")
async def get_scan(
    scan_id:      str,
    current_user: dict = Depends(get_current_user),
) -> dict:
    admin = get_supabase_admin()
    res = admin.table("scan_records").select("*") \
               .eq("id", scan_id) \
               .eq("user_id", current_user["id"]) \
               .single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Scan not found.")

    scan        = res.data
    confidence  = scan.get("confidence") or 0.0
    disease_info = get_disease_info(scan.get("predicted_class", ""))

    return {
        "scan_id":    scan["id"],
        "status":     scan.get("status", "completed"),
        "disclaimer": DISCLAIMER,
        "image": {
            "filename":            scan.get("original_filename", ""),
            "original_url":        scan.get("image_path", ""),
            "gradcam_heatmap_url": scan.get("gradcam_path"),
            "gradcam_overlay_url": scan.get("gradcam_overlay_path"),
            "gradcam_figure_url":  scan.get("gradcam_figure_path"),
        },
        "prediction": {
            "predicted_class":      scan.get("predicted_class"),
            "confidence":           confidence,
            "confidence_percentage": round(confidence * 100, 2),
            "risk_level":           scan.get("risk_level"),
            "probabilities":        scan.get("probabilities", {}),
            "top_predictions":      scan.get("top_predictions", []),
            "model_version":        scan.get("model_version"),
            "inference_time_ms":    scan.get("inference_time_ms"),
        },
        "disease_info": disease_info,
        "notes":        scan.get("notes"),
        "created_at":   scan.get("created_at", ""),
    }
