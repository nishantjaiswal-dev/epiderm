"""Epiderma — Settings Router (Supabase)"""

from fastapi import APIRouter, Depends
from core.dependencies import get_current_user
from core.supabase_client import get_supabase_admin

router = APIRouter()


@router.get("")
async def get_settings(current_user: dict = Depends(get_current_user)):
    admin = get_supabase_admin()
    res = admin.table("profiles").select("theme, language, notification_prefs").eq("id", current_user["id"]).single().execute()
    return res.data or {"theme": "light", "language": "en"}


@router.patch("")
async def update_settings(payload: dict, current_user: dict = Depends(get_current_user)):
    allowed = ["theme", "language", "notification_prefs"]
    update_data = {k: v for k, v in payload.items() if k in allowed}
    admin = get_supabase_admin()
    admin.table("profiles").upsert({"id": current_user["id"], **update_data}).execute()
    return {"message": "Settings updated.", "success": True}
