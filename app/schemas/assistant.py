from pydantic import BaseModel, field_validator
from typing import Optional, Dict, Any
import re

class TranscriberConfig(BaseModel):
    provider: str = "deepgram"
    model: Optional[str] = "nova-2"
    language: Optional[str] = "en-US"
    smart_format: Optional[bool] = True

class VoiceConfig(BaseModel):
    provider: str = "11labs"
    voice_id: Optional[str] = "rachel"
    model: Optional[str] = "eleven_turbo_v2"
    speed: Optional[float] = 1.0
    stability: Optional[float] = 0.5
    similarity_boost: Optional[float] = 0.75

class WebhookConfig(BaseModel):
    enabled: bool = False
    call_started_url: Optional[str] = None
    call_ended_url: Optional[str] = None
    call_updates_url: Optional[str] = None
    retry_count: Optional[int] = 3
    timeout_seconds: Optional[int] = 30

    @field_validator("call_started_url", "call_ended_url", "call_updates_url", mode="before")
    @classmethod
    def validate_url(cls, v):
        if v and str(v).strip():
            pattern = re.compile(r"^https?://[^\s/$.?#].[^\s]*$")
            if not pattern.match(str(v)):
                raise ValueError(f"Invalid URL: {v}")
        return v or None

class AssistantCreate(BaseModel):
    name: str
    model: Dict[str, Any]
    transcriber: Optional[TranscriberConfig] = None
    voice: Optional[VoiceConfig] = None
    first_message: Optional[str] = None
    system_prompt: Optional[str] = None
    webhook: Optional[WebhookConfig] = None

class AssistantUpdate(BaseModel):
    name: Optional[str] = None
    model: Optional[Dict[str, Any]] = None
    transcriber: Optional[TranscriberConfig] = None
    voice: Optional[VoiceConfig] = None
    first_message: Optional[str] = None
    system_prompt: Optional[str] = None
    webhook: Optional[WebhookConfig] = None
