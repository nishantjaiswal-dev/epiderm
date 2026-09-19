"""
Epiderma — Auth Router (Supabase)
All auth is delegated to Supabase. These endpoints are thin wrappers
so the frontend can use the existing API structure unchanged.
"""

import logging
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from core.supabase_client import get_supabase_admin, get_supabase_anon
from core.dependencies import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter()


# ── Schemas ───────────────────────────────────────────────────────────────────

class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    username: str = ""
    full_name: str = ""


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int = 3600


class RefreshRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(payload: SignupRequest):
    try:
        supabase = get_supabase_anon()
        res = supabase.auth.sign_up({
            "email": payload.email,
            "password": payload.password,
            "options": {
                "data": {
                    "username": payload.username,
                    "full_name": payload.full_name,
                }
            }
        })
        if res.user is None:
            raise HTTPException(status_code=400, detail="Signup failed. Email may already be registered.")

        # Also upsert profile row in Supabase DB
        admin = get_supabase_admin()
        admin.table("profiles").upsert({
            "id": res.user.id,
            "email": payload.email,
            "username": payload.username,
            "full_name": payload.full_name,
            "language": "en",
            "theme": "light",
        }).execute()

        return {"message": "Account created successfully. You can now sign in.", "success": True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Signup error: %s", e)
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest):
    try:
        supabase = get_supabase_anon()
        res = supabase.auth.sign_in_with_password({
            "email": payload.email,
            "password": payload.password,
        })
        if not res.session:
            raise HTTPException(status_code=401, detail="Incorrect email or password.")

        return TokenResponse(
            access_token=res.session.access_token,
            refresh_token=res.session.refresh_token,
            expires_in=res.session.expires_in or 3600,
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Login error: %s", e)
        raise HTTPException(status_code=401, detail="Incorrect email or password.")


@router.post("/refresh", response_model=TokenResponse)
async def refresh(payload: RefreshRequest):
    try:
        supabase = get_supabase_anon()
        res = supabase.auth.refresh_session(payload.refresh_token)
        if not res.session:
            raise HTTPException(status_code=401, detail="Invalid refresh token.")
        return TokenResponse(
            access_token=res.session.access_token,
            refresh_token=res.session.refresh_token,
            expires_in=res.session.expires_in or 3600,
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail="Could not refresh session.")


@router.post("/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    try:
        supabase = get_supabase_anon()
        supabase.auth.sign_out()
    except Exception:
        pass
    return {"message": "Logged out successfully.", "success": True}


@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordRequest):
    try:
        supabase = get_supabase_anon()
        supabase.auth.reset_password_email(payload.email)
    except Exception:
        pass
    return {"message": "If that email is registered, a reset link has been sent.", "success": True}


@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    try:
        admin = get_supabase_admin()
        res = admin.table("profiles").select("*").eq("id", current_user["id"]).single().execute()
        profile = res.data or {}
        return {
            "id": current_user["id"],
            "email": current_user["email"],
            "username": profile.get("username", ""),
            "full_name": profile.get("full_name", ""),
            "age": profile.get("age"),
            "gender": profile.get("gender"),
            "country": profile.get("country"),
            "timezone": profile.get("timezone"),
            "language": profile.get("language", "en"),
            "theme": profile.get("theme", "light"),
            "avatar_url": profile.get("avatar_url"),
            "is_verified": True,
            "is_active": True,
            "created_at": profile.get("created_at", ""),
            "notification_prefs": profile.get("notification_prefs", {}),
        }
    except Exception as e:
        logger.error("get_me error: %s", e)
        return {
            "id": current_user["id"],
            "email": current_user["email"],
            "username": current_user.get("user_metadata", {}).get("username", ""),
            "full_name": current_user.get("user_metadata", {}).get("full_name", ""),
            "language": "en",
            "theme": "light",
            "is_verified": True,
            "is_active": True,
            "created_at": "",
        }
