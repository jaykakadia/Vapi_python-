from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any
from vapi import Vapi

from app.schemas.assistant import AssistantCreate, AssistantUpdate
from app.services.vapi_client import get_vapi_client, build_transcriber, build_voice, build_server

router = APIRouter(prefix="/assistants", tags=["Assistants"])

@router.post("")
async def create_assistant(data: AssistantCreate, client: Vapi = Depends(get_vapi_client)):
    """Create a new Vapi assistant with full configuration."""
    try:
        payload: Dict[str, Any] = {"name": data.name, "model": data.model}

        if data.transcriber:
            payload["transcriber"] = build_transcriber(data.transcriber)
        if data.voice:
            payload["voice"] = build_voice(data.voice)
        if data.first_message:
            payload["firstMessage"] = data.first_message
        if data.webhook:
            server = build_server(data.webhook)
            if server:
                payload["server"] = server

        response = client.assistants.create(**payload)
        return response
    except Exception as e:
        print(f"Error creating assistant: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("")
async def list_assistants(client: Vapi = Depends(get_vapi_client)):
    """List all assistants."""
    try:
        return client.assistants.list()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{assistant_id}")
async def update_assistant(assistant_id: str, data: AssistantUpdate, client: Vapi = Depends(get_vapi_client)):
    """Update an existing assistant."""
    try:
        payload: Dict[str, Any] = {}

        if data.name:
            payload["name"] = data.name
        if data.model:
            payload["model"] = data.model
        if data.transcriber:
            payload["transcriber"] = build_transcriber(data.transcriber)
        if data.voice:
            payload["voice"] = build_voice(data.voice)
        if data.first_message:
            payload["firstMessage"] = data.first_message
        if data.webhook:
            server = build_server(data.webhook)
            if server:
                payload["server"] = server

        response = client.assistants.update(assistant_id, **payload)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
