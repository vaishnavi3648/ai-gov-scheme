from pydantic_settings import BaseSettings
from typing import List, Optional
import json
import os


class Settings(BaseSettings):
    APP_NAME: str = "AI Government Scheme Explainer"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "change-this-secret-key-in-production-min-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080

    DATABASE_URL: str = "sqlite:///./govscheme.db"
    ASYNC_DATABASE_URL: str = "sqlite+aiosqlite:///./govscheme.db"

    SUPABASE_URL: Optional[str] = None
    SUPABASE_KEY: Optional[str] = None

    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    GOOGLE_REDIRECT_URI: str = "http://localhost:8000/api/auth/google/callback"

    CLOUDINARY_CLOUD_NAME: Optional[str] = None
    CLOUDINARY_API_KEY: Optional[str] = None
    CLOUDINARY_API_SECRET: Optional[str] = None

    HUGGINGFACE_TOKEN: Optional[str] = None

    FRONTEND_URL: str = "http://localhost:3000"
    CORS_ORIGINS: str = '["http://localhost:3000","http://127.0.0.1:3000"]'

    ADMIN_EMAIL: str = "admin@govscheme.ai"
    ADMIN_PASSWORD: str = "Admin@123456"

    model_config = {"env_file": ".env", "case_sensitive": True, "extra": "ignore"}

    def get_cors_origins(self) -> List[str]:
        try:
            return json.loads(self.CORS_ORIGINS)
        except Exception:
            return [self.CORS_ORIGINS]


settings = Settings()
