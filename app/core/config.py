from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "Vapi Dashboard API"
    VAPI_API_KEY: str
    CORS_ORIGINS: List[str] = ["*"]
    
    # Allows falling back to standard env variable if .env isn't present
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

settings = Settings()
