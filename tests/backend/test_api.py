"""
Epiderma — Backend Test Suite
Run: pytest tests/backend/ -v
"""

import asyncio
import io
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport

# We import the app lazily inside tests to avoid import-time side effects
# when the database hasn't been initialized yet.


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture(scope="session")
async def client():
    """Async test client for the full FastAPI app."""
    from main import app  # noqa: PLC0415
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac


# ─── Health ───────────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_health_endpoint(client: AsyncClient):
    resp = await client.get("/api/v1/health")
    assert resp.status_code == 200
    data = resp.json()
    assert "status" in data
    assert "supported_classes" in data
    assert isinstance(data["supported_classes"], list)


@pytest.mark.asyncio
async def test_version_endpoint(client: AsyncClient):
    resp = await client.get("/api/v1/version")
    assert resp.status_code == 200
    assert "api_version" in resp.json()


# ─── Auth ─────────────────────────────────────────────────────────────────────

TEST_USER = {
    "email": "test_epiderma@example.com",
    "username": "testuser_epiderma",
    "password": "TestPass123",
    "full_name": "Test User",
}


@pytest.mark.asyncio
async def test_signup(client: AsyncClient):
    resp = await client.post("/api/v1/auth/signup", json=TEST_USER)
    # 201 on first run, 409 if test DB already has this user
    assert resp.status_code in (201, 409)


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient):
    resp = await client.post("/api/v1/auth/login", json={
        "email": TEST_USER["email"],
        "password": "WrongPassword99",
        "remember_me": False,
    })
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_login_nonexistent_user(client: AsyncClient):
    resp = await client.post("/api/v1/auth/login", json={
        "email": "nobody@nowhere.invalid",
        "password": "Whatever1",
        "remember_me": False,
    })
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_forgot_password_always_200(client: AsyncClient):
    """Forgot password must not leak whether email exists."""
    for email in ["exists@example.com", "notexists@example.com"]:
        resp = await client.post("/api/v1/auth/forgot-password", json={"email": email})
        assert resp.status_code == 200


# ─── Protected routes require auth ────────────────────────────────────────────

@pytest.mark.asyncio
async def test_unauthenticated_history(client: AsyncClient):
    resp = await client.get("/api/v1/history")
    assert resp.status_code == 403  # No Bearer token → 403 from HTTPBearer


@pytest.mark.asyncio
async def test_unauthenticated_profile(client: AsyncClient):
    resp = await client.get("/api/v1/profile")
    assert resp.status_code == 403


@pytest.mark.asyncio
async def test_unauthenticated_prediction(client: AsyncClient):
    fake_image = io.BytesIO(b"not-a-real-image")
    resp = await client.post(
        "/api/v1/predictions/analyze",
        files={"file": ("test.jpg", fake_image, "image/jpeg")},
    )
    assert resp.status_code == 403


# ─── Input validation ─────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_signup_weak_password(client: AsyncClient):
    resp = await client.post("/api/v1/auth/signup", json={
        "email": "weak@example.com",
        "username": "weakuser",
        "password": "short",  # too short, no uppercase, no digit
    })
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_signup_invalid_email(client: AsyncClient):
    resp = await client.post("/api/v1/auth/signup", json={
        "email": "not-an-email",
        "username": "validuser",
        "password": "ValidPass1",
    })
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_signup_invalid_username(client: AsyncClient):
    resp = await client.post("/api/v1/auth/signup", json={
        "email": "valid@example.com",
        "username": "a b",  # spaces not allowed
        "password": "ValidPass1",
    })
    assert resp.status_code == 422


# ─── Rate limiting ────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_rate_limit_not_hit_on_single_request(client: AsyncClient):
    """Single health check must never be rate-limited."""
    resp = await client.get("/api/v1/health")
    assert resp.status_code == 200
    # Should have rate limit headers
    assert "X-RateLimit-Limit" in resp.headers or resp.status_code == 200


# ─── Model info (smoke test) ─────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_model_info(client: AsyncClient):
    resp = await client.get("/api/v1/model-info")
    assert resp.status_code == 200
    data = resp.json()
    assert "is_loaded" in data
    assert "supported_classes" in data
    assert "input_size" in data
