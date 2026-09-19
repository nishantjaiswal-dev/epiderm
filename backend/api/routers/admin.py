"""Epiderma — Admin Router (Supabase) — Architecture only, UI not exposed"""

from fastapi import APIRouter, Depends, HTTPException, status
from core.dependencies import get_current_user
from core.supabase_client import get_supabase_admin

router = APIRouter()


async def require_admin(current_user: dict = Depends(get_current_user)):
    """Check admin flag stored in Supabase user metadata."""
    meta = current_user.get("user_metadata", {})
    if not meta.get("is_admin", False):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")
    return current_user


@router.get("/stats")
async def admin_stats(current_user: dict = Depends(require_admin)):
    admin = get_supabase_admin()
    profiles = admin.table("profiles").select("id", count="exact").execute()
    scans = admin.table("scan_records").select("id", count="exact").execute()
    return {
        "total_users": profiles.count or 0,
        "total_scans": scans.count or 0,
    }


@router.get("/users")
async def list_users(current_user: dict = Depends(require_admin)):
    admin = get_supabase_admin()
    res = admin.table("profiles").select("id, email, username, created_at").order("created_at", desc=True).limit(100).execute()
    return res.data or []
