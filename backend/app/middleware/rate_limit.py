from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from collections import defaultdict
import time
import logging

logger = logging.getLogger(__name__)

# Simple in-memory rate limiter (use Redis in production)
_request_counts = defaultdict(list)
RATE_LIMIT = 100  # requests
RATE_WINDOW = 60  # seconds


def setup_rate_limiter(app: FastAPI):
    @app.middleware("http")
    async def rate_limit_middleware(request: Request, call_next):
        # Skip rate limiting for health checks
        if request.url.path in ["/health", "/"]:
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        now = time.time()

        # Clean old requests
        _request_counts[client_ip] = [
            t for t in _request_counts[client_ip]
            if now - t < RATE_WINDOW
        ]

        if len(_request_counts[client_ip]) >= RATE_LIMIT:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please try again later."}
            )

        _request_counts[client_ip].append(now)
        return await call_next(request)
