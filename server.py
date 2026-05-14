from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from vapi import Vapi
import os
import secrets
import re
from datetime import datetime
from dotenv import load_dotenv
from typing import List, Optional, Dict, Any

load_dotenv()

app = FastAPI(title="Vapi Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Vapi(token=os.getenv("VAPI_API_KEY"))


# ─── Pydantic Models ────────────────────────────────────────────────────────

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


# ─── Mappers: Vapi -> UI ───────────────────────────────────────────────────

def _format_date(val: Any) -> str:
    if not val: return "N/A"
    try:
        if isinstance(val, str):
            dt = datetime.fromisoformat(val.replace("Z", "+00:00"))
        else:
            dt = val
        return dt.strftime("%b %d, %I:%M %p")
    except:
        return str(val)

def _format_duration(seconds: Optional[float]) -> str:
    if not seconds: return "0s"
    m = int(seconds // 60)
    s = int(seconds % 60)
    return f"{m}m {s}s" if m > 0 else f"{s}s"

def _map_call_to_ui(call: Any) -> Dict[str, Any]:
    # Extract customer info
    customer = getattr(call, "customer", None)
    name = "Anonymous Caller"
    number = "Web Call"
    
    if customer:
        name = getattr(customer, "name", name) or name
        number = getattr(customer, "number", number) or number
        if not number and getattr(call, "type", "") == "webCall":
            number = "Web Call"
    
    # Extract assistant info
    assistant_name = "Assistant"
    activations = getattr(call, "assistant_activations", [])
    if activations and len(activations) > 0:
        assistant_name = getattr(activations[0], "assistant_name", assistant_name)

    return {
        "id": getattr(call, "id", "unknown"),
        "name": name,
        "number": number,
        "outcome": getattr(call, "ended_reason", "Ongoing").replace("-", " ").replace(".", " ").title(),
        "tags": [assistant_name],
        "duration": _format_duration(getattr(call, "duration_seconds", 0)),
        "date": _format_date(getattr(call, "started_at", None)),
        "assistant": assistant_name,
        "cost": f"${getattr(call, 'cost', 0.0):.2f}"
    }

# ─── Helper: Build Vapi Payload ─────────────────────────────────────────────

def _build_transcriber(t: TranscriberConfig) -> Dict[str, Any]:
    return {
        "provider": t.provider,
        "model": t.model,
        "language": t.language,
        "smartFormat": t.smart_format,
    }


def _build_voice(v: VoiceConfig) -> Dict[str, Any]:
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


def _build_server(w: WebhookConfig) -> Optional[Dict[str, Any]]:
    if not w.enabled:
        return None
    urls = [w.call_started_url, w.call_ended_url, w.call_updates_url]
    if not any(urls):
        return None
    server_url = w.call_updates_url or w.call_ended_url or w.call_started_url
    return {"url": server_url}


# ─── Assistant Endpoints ─────────────────────────────────────────────────────

@app.post("/assistants")
async def create_assistant(data: AssistantCreate):
    try:
        payload: Dict[str, Any] = {"name": data.name, "model": data.model}
        if data.transcriber:
            payload["transcriber"] = _build_transcriber(data.transcriber)
        if data.voice:
            payload["voice"] = _build_voice(data.voice)
        if data.first_message:
            payload["firstMessage"] = data.first_message
        if data.webhook:
            server = _build_server(data.webhook)
            if server:
                payload["server"] = server

        return client.assistants.create(**payload)
    except Exception as e:
        print(f"Error creating assistant: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/assistants")
async def list_assistants():
    try:
        return client.assistants.list()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/assistants/{assistant_id}")
async def update_assistant(assistant_id: str, data: AssistantUpdate):
    try:
        payload: Dict[str, Any] = {}
        if data.name: payload["name"] = data.name
        if data.model: payload["model"] = data.model
        if data.transcriber: payload["transcriber"] = _build_transcriber(data.transcriber)
        if data.voice: payload["voice"] = _build_voice(data.voice)
        if data.first_message: payload["firstMessage"] = data.first_message
        if data.webhook:
            server = _build_server(data.webhook)
            if server: payload["server"] = server

        return client.assistants.update(assistant_id, **payload)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Call History Endpoints ──────────────────────────────────────────────────

@app.get("/calls")
async def list_calls(limit: int = 20):
    try:
        vapi_calls = client.calls.list(limit=limit)
        ui_calls = [_map_call_to_ui(c) for c in vapi_calls]
        return {"calls": ui_calls, "total": len(ui_calls)}
    except Exception as e:
        print(f"Error listing calls: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/calls/{call_id}")
async def get_call(call_id: str):
    try:
        call = client.calls.get(call_id)
        ui_call = _map_call_to_ui(call)
        
        # 1. Structured Messages (Better than raw transcript parsing)
        messages_raw = getattr(call, "messages", [])
        formatted_messages = []
        for msg in messages_raw:
            role = getattr(msg, "role", "unknown")
            content = getattr(msg, "content", "")
            if content and role in ["assistant", "user", "bot"]:
                # Map 'assistant' to 'bot' for UI consistency
                ui_role = "bot" if role in ["assistant", "bot"] else "user"
                formatted_messages.append({"role": ui_role, "content": content})
        
        # Fallback to transcript parsing if messages are empty
        if not formatted_messages:
            transcript_raw = getattr(call, "transcript", "")
            if transcript_raw:
                lines = transcript_raw.strip().split("\n")
                for line in lines:
                    if line.startswith("AI:"):
                        formatted_messages.append({"role": "bot", "content": line.replace("AI:", "").strip()})
                    elif line.startswith("User:"):
                        formatted_messages.append({"role": "user", "content": line.replace("User:", "").strip()})
        
        ui_call["transcript"] = formatted_messages
        
        # 2. Extract Official Recording URL
        # Vapi usually provides this in recording_url or inside the artifact plan
        rec_url = getattr(call, "recording_url", None)
        ui_call["recording_url"] = rec_url
        
        # 3. Add Summary and UTM data if available
        ui_call["summary"] = getattr(call, "summary", "")
        
        return ui_call
    except Exception as e:
        print(f"Error getting call {call_id}: {e}")
        raise HTTPException(status_code=404, detail=f"Call not found")


@app.delete("/calls/{call_id}")
async def delete_call(call_id: str):
    try:
        client.calls.delete(call_id)
        return {"success": True, "id": call_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/webhook-secret")
async def generate_webhook_secret():
    return {"secret": secrets.token_hex(32)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
