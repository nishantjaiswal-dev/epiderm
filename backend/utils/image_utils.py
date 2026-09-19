"""
Epiderma — Image Validation Utilities
Client-side and server-side image validation.
"""

import hashlib
import io
import logging
from typing import Tuple

from fastapi import HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

from config.settings import settings

logger = logging.getLogger(__name__)

MAX_SIZE_BYTES = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
ALLOWED_CONTENT_TYPES = set(settings.ALLOWED_IMAGE_TYPES)
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MIN_DIMENSION = 64   # pixels — reject tiny thumbnails
MAX_DIMENSION = 8192  # pixels — reject absurdly large images


async def validate_and_read_image(file: UploadFile) -> Tuple[bytes, Image.Image]:
    """
    Validate an uploaded image file.

    Returns:
        Tuple of (raw_bytes, PIL Image)

    Raises:
        HTTPException 400/422 on any validation failure.
    """
    # 1. Content type check
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type '{file.content_type}'. Allowed: JPEG, PNG, WEBP.",
        )

    # 2. Read bytes
    raw_bytes = await file.read()

    # 3. Size check
    if len(raw_bytes) == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")
    if len(raw_bytes) > MAX_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    # 4. Attempt to open with Pillow (rejects corrupted files)
    try:
        pil_image = Image.open(io.BytesIO(raw_bytes))
        pil_image.verify()  # catches truncated/corrupt files
        # Re-open — verify() closes the image
        pil_image = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    except (UnidentifiedImageError, Exception) as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Uploaded file could not be decoded as an image. It may be corrupted.",
        ) from exc

    # 5. Dimension checks
    width, height = pil_image.size
    if width < MIN_DIMENSION or height < MIN_DIMENSION:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Image too small ({width}x{height}). Minimum dimension: {MIN_DIMENSION}px.",
        )
    if width > MAX_DIMENSION or height > MAX_DIMENSION:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Image too large ({width}x{height}). Maximum dimension: {MAX_DIMENSION}px.",
        )

    logger.info(
        "Image validated: %s | %dx%d | %.1f KB",
        file.filename,
        width,
        height,
        len(raw_bytes) / 1024,
    )
    return raw_bytes, pil_image


def compute_image_hash(raw_bytes: bytes) -> str:
    """SHA-256 hash of image bytes — used for duplicate detection."""
    return hashlib.sha256(raw_bytes).hexdigest()
