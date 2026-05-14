from fastapi import APIRouter
import secrets

router = APIRouter(tags=["Webhooks"])

@router.post("/webhook-secret")
async def generate_webhook_secret():
    """Generate a cryptographically secure webhook secret key."""
    secret = secrets.token_hex(32)
    return {"secret": secret}
