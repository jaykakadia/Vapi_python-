from vapi import Vapi
from app.core.config import settings
from typing import Optional, Dict, Any
from app.schemas.assistant import TranscriberConfig, VoiceConfig, WebhookConfig

def get_vapi_client() -> Vapi:
    """Dependency injection ready Vapi client."""
    return Vapi(token=settings.VAPI_API_KEY)

def build_transcriber(t: TranscriberConfig) -> Dict[str, Any]:
    return {
        "provider": t.provider,
        "model": t.model,
        "language": t.language,
        "smartFormat": t.smart_format,
    }

def build_voice(v: VoiceConfig) -> Dict[str, Any]:
    payload: Dict[str, Any] = {
        "provider": v.provider,
        "voiceId": v.voice_id,
    }
    if v.provider == "11labs":
        payload["model"] = v.model
        payload["stability"] = v.stability
        payload["similarityBoost"] = v.similarity_boost
    if v.speed is not None:
        payload["speed"] = v.speed
    return payload

def build_server(w: WebhookConfig) -> Optional[Dict[str, Any]]:
    """Map webhook config to Vapi server object."""
    if not w.enabled:
        return None
    urls = [w.call_started_url, w.call_ended_url, w.call_updates_url]
    if not any(urls):
        return None
    # Vapi uses a single server URL; we use the most general one
    server_url = w.call_updates_url or w.call_ended_url or w.call_started_url
    return {"url": server_url}
