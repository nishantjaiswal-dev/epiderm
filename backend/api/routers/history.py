"""Epiderma — History Router (Supabase)"""

import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from core.dependencies import get_current_user
from core.supabase_client import get_supabase_admin
from config.settings import settings

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("")
async def list_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = Query(None),
    risk_level: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user),
):
    try:
        admin = get_supabase_admin()
        query = admin.table("scan_records").select("*", count="exact").eq("user_id", current_user["id"])

        if risk_level:
            query = query.eq("risk_level", risk_level)
        if search:
            query = query.ilike("predicted_class", f"%{search}%")

        query = query.order("created_at", desc=True)
        offset = (page - 1) * page_size
        query = query.range(offset, offset + page_size - 1)

        res = query.execute()
        total = res.count or 0

        return {
            "items": res.data or [],
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": max(1, -(-total // page_size)),
        }
    except Exception as e:
        logger.error("list_history error: %s", e)
        return {"items": [], "total": 0, "page": page, "page_size": page_size, "total_pages": 1}


@router.get("/stats")
async def history_stats(current_user: dict = Depends(get_current_user)):
    try:
        admin = get_supabase_admin()
        res = admin.table("scan_records").select("risk_level, predicted_class").eq("user_id", current_user["id"]).execute()
        rows = res.data or []

        total = len(rows)
        high = sum(1 for r in rows if r.get("risk_level") == "high")
        medium = sum(1 for r in rows if r.get("risk_level") == "medium")
        low = sum(1 for r in rows if r.get("risk_level") == "low")

        # Most common class
        from collections import Counter
        classes = [r["predicted_class"] for r in rows if r.get("predicted_class")]
        most_common = Counter(classes).most_common(1)

        return {
            "total_scans": total,
            "high_risk": high,
            "medium_risk": medium,
            "low_risk": low,
            "most_common_class": most_common[0][0] if most_common else None,
        }
    except Exception as e:
        logger.error("stats error: %s", e)
        return {"total_scans": 0, "high_risk": 0, "medium_risk": 0, "low_risk": 0, "most_common_class": None}


@router.get("/{scan_id}")
async def get_history_item(scan_id: str, current_user: dict = Depends(get_current_user)):
    admin = get_supabase_admin()
    res = admin.table("scan_records").select("*").eq("id", scan_id).eq("user_id", current_user["id"]).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Scan not found.")
    return res.data


@router.patch("/{scan_id}/notes")
async def update_notes(scan_id: str, payload: dict, current_user: dict = Depends(get_current_user)):
    admin = get_supabase_admin()
    admin.table("scan_records").update({"notes": payload.get("notes", "")}).eq("id", scan_id).eq("user_id", current_user["id"]).execute()
    return {"message": "Notes updated.", "success": True}


@router.delete("/{scan_id}")
async def delete_scan(scan_id: str, current_user: dict = Depends(get_current_user)):
    admin = get_supabase_admin()
    admin.table("scan_records").delete().eq("id", scan_id).eq("user_id", current_user["id"]).execute()
    return {"message": "Scan deleted.", "success": True}


@router.delete("")
async def delete_all(current_user: dict = Depends(get_current_user)):
    admin = get_supabase_admin()
    admin.table("scan_records").delete().eq("user_id", current_user["id"]).execute()
    return {"message": "All scans deleted.", "success": True}
