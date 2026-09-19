"""Epiderma — Profile Router (Supabase)"""

from fastapi import APIRouter, Depends, HTTPException
from core.dependencies import get_current_user
from core.supabase_client import get_supabase_admin

router = APIRouter()


@router.get("")
async def get_profile(current_user: dict = Depends(get_current_user)):
    admin = get_supabase_admin()
    res = admin.table("profiles").select("*").eq("id", current_user["id"]).single().execute()
    profile = res.data or {}
    return {
        "id": current_user["id"],
        "email": current_user["email"],
        **profile,
        "is_verified": True,
        "is_active": True,
    }


@router.patch("")
async def update_profile(payload: dict, current_user: dict = Depends(get_current_user)):
    allowed = ["full_name", "username", "age", "gender", "country", "timezone", "language", "theme", "notification_prefs", "avatar_url"]
    update_data = {k: v for k, v in payload.items() if k in allowed}
    if not update_data:
        raise HTTPException(status_code=400, detail="No valid fields to update.")
    admin = get_supabase_admin()
    admin.table("profiles").upsert({"id": current_user["id"], **update_data}).execute()
    return {"message": "Profile updated.", "success": True}


@router.delete("")
async def delete_account(current_user: dict = Depends(get_current_user)):
    admin = get_supabase_admin()
    admin.auth.admin.delete_user(current_user["id"])
    return {"message": "Account deleted.", "success": True}
