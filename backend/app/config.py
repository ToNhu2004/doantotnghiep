from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional
from pathlib import Path


ROOT_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(ROOT_ENV_FILE, ".env"),
        protected_namespaces=("settings_",),
        extra="ignore",
    )

    SECRET_KEY: str = "your-super-secret-key-change-in-production-2024"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    DATABASE_URL: str = "sqlite:///./shop.db"
    FRONTEND_URL: str = "http://localhost:5173"

    # Groq LLM
    GROQ_API_KEY: Optional[str] = None
    model_groq: str = "llama-3.1-8b-instant"

    # Sentence-Transformers embedding model name (from .env)
    model_name_embedding: str = "all-MiniLM-L6-v2"


settings = Settings()
