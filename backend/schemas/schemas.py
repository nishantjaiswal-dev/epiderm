"""
Epiderma — Pydantic Schemas
All request/response models with validation.
"""

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


# ─── Auth Schemas ─────────────────────────────────────────────────────────────

class SignupRequest(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50, pattern=r"^[a-zA-Z0-9_-]+$")
    password: str = Field(..., min_length=8, max_length=128)
    full_name: Optional[str] = Field(None, max_length=200)

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one digit.")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int  # seconds


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8)


class VerifyEmailRequest(BaseModel):
    token: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8)


# ─── User / Profile Schemas ───────────────────────────────────────────────────

class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None
    age: Optional[int] = Field(None, ge=1, le=120)
    gender: Optional[str] = None
    country: Optional[str] = None
    timezone: Optional[str] = None
    language: str = "en"
    theme: str = "light"


class UserResponse(UserBase):
    id: str
    is_verified: bool
    is_active: bool
    avatar_url: Optional[str] = None
    notification_prefs: Optional[Dict[str, Any]] = None
    created_at: datetime
    last_login_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UpdateProfileRequest(BaseModel):
    full_name: Optional[str] = Field(None, max_length=200)
    age: Optional[int] = Field(None, ge=1, le=120)
    gender: Optional[str] = None
    country: Optional[str] = None
    timezone: Optional[str] = None
    language: Optional[str] = None
    theme: Optional[str] = None
    notification_prefs: Optional[Dict[str, Any]] = None


# ─── Prediction Schemas ───────────────────────────────────────────────────────

class TopPrediction(BaseModel):
    class_name: str = Field(alias="class")
    probability: float
    percentage: float

    class Config:
        populate_by_name = True


class PredictionResult(BaseModel):
    predicted_class: str
    confidence: float
    confidence_percentage: float
    risk_level: str  # low | medium | high
    probabilities: Dict[str, float]
    top_predictions: List[Dict[str, Any]]
    model_version: str
    classes_count: int
    inference_time_ms: float


class ScanResponse(BaseModel):
    scan_id: str
    status: str
    prediction: Optional[PredictionResult] = None
    gradcam_heatmap_url: Optional[str] = None
    gradcam_overlay_url: Optional[str] = None
    original_url: Optional[str] = None
    image_filename: str
    created_at: datetime
    disease_info: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True


# ─── History Schemas ──────────────────────────────────────────────────────────

class ScanRecordResponse(BaseModel):
    id: str
    original_filename: str
    predicted_class: Optional[str] = None
    confidence: Optional[float] = None
    risk_level: Optional[str] = None
    top_predictions: Optional[List[Dict[str, Any]]] = None
    gradcam_overlay_path: Optional[str] = None
    notes: Optional[str] = None
    status: str
    created_at: datetime
    report_path: Optional[str] = None

    class Config:
        from_attributes = True


class UpdateScanNotesRequest(BaseModel):
    notes: str = Field(..., max_length=2000)


class PaginatedHistory(BaseModel):
    items: List[ScanRecordResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# ─── Report Schemas ───────────────────────────────────────────────────────────

class ReportResponse(BaseModel):
    scan_id: str
    report_url: str
    generated_at: datetime


# ─── Settings Schemas ─────────────────────────────────────────────────────────

class UserSettingsUpdate(BaseModel):
    theme: Optional[str] = None
    language: Optional[str] = None
    notification_prefs: Optional[Dict[str, Any]] = None


# ─── Health / Info Schemas ────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    version: str
    model_loaded: bool
    model_version: Optional[str] = None
    supported_classes: List[str]
    environment: str
    timestamp: datetime


class ModelInfoResponse(BaseModel):
    model_version: str
    supported_classes: List[str]
    input_size: int
    is_loaded: bool
    device: str


# ─── Common ───────────────────────────────────────────────────────────────────

class MessageResponse(BaseModel):
    message: str
    success: bool = True


class ErrorResponse(BaseModel):
    error: str
    message: str
    details: Optional[Any] = None
