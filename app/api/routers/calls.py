from fastapi import APIRouter, HTTPException, Depends
from typing import Optional, Dict, Any, List
from vapi import Vapi
from app.services.vapi_client import get_vapi_client

router = APIRouter(prefix="/calls", tags=["Calls"])

def mock_calls() -> List[Dict[str, Any]]:
    return [
        {"id": "mock_1", "name": "John Doe", "number": "+44 98746 51204", "outcome": "Bot Handled", "tags": ["Lead"], "duration": "3m 20s", "date": "May 2, 10:30 AM"},
        {"id": "mock_2", "name": "Anonymous Caller", "number": "+44 93147 84520", "outcome": "Transferred", "tags": [], "duration": "3m 20s", "date": "May 2, 10:30 AM"},
    ]

def mock_call_detail(call_id: str) -> Dict[str, Any]:
    return {
        "id": call_id,
        "name": "John Doe",
        "number": "+44 98746 51204",
        "outcome": "Bot Handled",
        "duration": "3m 20s",
        "transcript": [{"role": "bot", "content": "Hello, how can I help you?"}]
    }

@router.get("")
async def list_calls(
    limit: int = 10,
    page: int = 1,
    outcome: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    client: Vapi = Depends(get_vapi_client)
):
    """List calls from Vapi. Falls back to mock data if no real calls exist."""
    try:
        page = max(1, page)
        limit = min(max(1, limit), 100)

        calls = client.calls.list(limit=limit)
        call_list = list(calls) if calls else []

        if not call_list:
            call_list = mock_calls()

        return {"calls": call_list, "page": page, "total": len(call_list)}
    except Exception as e:
        mock = mock_calls()
        return {"calls": mock, "page": 1, "total": len(mock), "warning": str(e)}

@router.get("/{call_id}")
async def get_call(call_id: str, client: Vapi = Depends(get_vapi_client)):
    """Get a single call by ID."""
    try:
        if call_id.startswith("mock_"):
            return mock_call_detail(call_id)
        return client.calls.get(call_id)
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Call not found: {e}")

@router.delete("/{call_id}")
async def delete_call(call_id: str, client: Vapi = Depends(get_vapi_client)):
    """Delete a call record."""
    try:
        if call_id.startswith("mock_"):
            return {"success": True, "id": call_id}
        client.calls.delete(call_id)
        return {"success": True, "id": call_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
