import os
from typing import List, Optional
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ENVIRONMENT: str = Field(default="development", description="Environment mode: development, production, test")
    DEBUG: bool = Field(default=True, description="Debug flag")
    LOG_LEVEL: str = Field(default="INFO", description="Log level")

    # Security & Auth
    SECRET_KEY: str = Field(
        default="super-secret-key-jobhunter-ai-agent-2026-production-grade",
        description="JWT signing secret key"
    )
    ALGORITHM: str = Field(default="HS256", description="JWT Algorithm")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=1440, description="Token validity in minutes (24h default)")

    # Persistence
    DATABASE_URL: str = Field(
        default="sqlite:///./jobhunter_dev.db",
        description="Database connection URL"
    )

    # Queue & Broker
    REDIS_URL: str = Field(default="redis://localhost:6380/0", description="Redis connection URL")
    CELERY_BROKER_URL: str = Field(default="redis://localhost:6380/0", description="Celery broker URL")
    CELERY_RESULT_BACKEND: str = Field(default="redis://localhost:6380/0", description="Celery result backend")

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ]

    # File Storage
    UPLOAD_DIR: str = Field(default="./uploads", description="Directory for resume & document storage")

    # External APIs
    LLM_PROVIDER: str = Field(default="gemini", description="AI provider: gemini, openai, mock")
    GEMINI_API_KEY: Optional[str] = None
    OPENAI_API_KEY: Optional[str] = None

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
