from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routers import assistants, calls, webhooks

def create_app() -> FastAPI:
    app = FastAPI(title=settings.PROJECT_NAME)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(assistants.router)
    app.include_router(calls.router)
    app.include_router(webhooks.router)
    
    # Implementing the specific requested feature placeholder 
    # as a standard Health Check and App Info endpoint
    @app.get("/health", tags=["Health"])
    async def health_check():
        return {
            "status": "ok", 
            "project": settings.PROJECT_NAME,
            "message": "Production-ready backend architecture loaded successfully."
        }

    return app

app = create_app()
