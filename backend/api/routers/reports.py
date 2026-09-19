"""Epiderma — Reports Router (Supabase)"""

import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from core.dependencies import get_current_user
from core.supabase_client import get_supabase_admin
from config.settings import settings
from reports.report_generator import generate_scan_report
from utils.disease_info import get_disease_info

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/{scan_id}/generate")
async def generate_report(
    scan_id: str,
    current_user: dict = Depends(get_current_user),
):
    admin = get_supabase_admin()
    res = admin.table("scan_records").select("*").eq("id", scan_id).eq("user_id", current_user["id"]).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Scan not found.")

    scan = res.data
    if not scan.get("predicted_class"):
        raise HTTPException(status_code=400, detail="Scan has no prediction results.")

    disease_info = get_disease_info(scan["predicted_class"])

    report_path = generate_scan_report(
        scan_id=scan_id,
        user_name=current_user.get("user_metadata", {}).get("full_name", current_user.get("email", "")),
        user_email=current_user.get("email", ""),
        predicted_class=scan["predicted_class"],
        confidence=scan.get("confidence", 0.0),
        risk_level=scan.get("risk_level", "unknown"),
        top_predictions=scan.get("top_predictions", []),
        gradcam_overlay_path=scan.get("gradcam_overlay_path"),
        disease_info=disease_info,
        notes=scan.get("notes"),
        output_dir=settings.REPORT_DIR,
        report_base_url=settings.REPORT_BASE_URL,
    )

    now = datetime.now(timezone.utc).isoformat()
    admin.table("scan_records").update({
        "report_path": report_path,
        "report_generated_at": now,
    }).eq("id", scan_id).execute()

    return {"scan_id": scan_id, "report_url": report_path, "generated_at": now}


@router.get("/{scan_id}")
async def get_report(scan_id: str, current_user: dict = Depends(get_current_user)):
    admin = get_supabase_admin()
    res = admin.table("scan_records").select("report_path, report_generated_at").eq("id", scan_id).eq("user_id", current_user["id"]).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Scan not found.")
    if not res.data.get("report_path"):
        raise HTTPException(status_code=404, detail="No report generated yet. POST to /reports/{scan_id}/generate first.")
    return {
        "scan_id": scan_id,
        "report_url": res.data["report_path"],
        "generated_at": res.data.get("report_generated_at"),
    }
