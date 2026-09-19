"""
Epiderma — In-Memory Rate Limiter Middleware
Simple sliding window rate limiter using a dict.
For production, replace with Redis-backed implementation.
"""

import time
from collections import defaultdict, deque
from typing import Deque, Dict

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, calls: int = 100, period: int = 60):
        super().__init__(app)
        self.calls = calls          # max requests
        self.period = period        # per N seconds
        self._windows: Dict[str, Deque[float]] = defaultdict(deque)

    def _get_client_id(self, request: Request) -> str:
        forwarded = request.headers.get("X-Forwarded-For")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return request.client.host if request.client else "unknown"

    async def dispatch(self, request: Request, call_next):
        # Skip rate limiting for health checks
        if request.url.path in {"/", "/api/v1/health"}:
            return await call_next(request)

        client_id = self._get_client_id(request)
        now = time.time()
        window = self._windows[client_id]

        # Remove timestamps outside current window
        while window and window[0] < now - self.period:
            window.popleft()

        if len(window) >= self.calls:
            retry_after = int(self.period - (now - window[0])) + 1
            return JSONResponse(
                status_code=429,
                content={
                    "error": "rate_limit_exceeded",
                    "message": f"Too many requests. Please retry after {retry_after} seconds.",
                    "retry_after": retry_after,
                },
                headers={"Retry-After": str(retry_after)},
            )

        window.append(now)
        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(self.calls)
        response.headers["X-RateLimit-Remaining"] = str(self.calls - len(window))
        return response
