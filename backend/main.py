from fastapi import FastAPI

from backend.core.config import settings
from backend.api.router import router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.PROJECT_DESCRIPTION,
    version=settings.PROJECT_VERSION,
)

app.include_router(router)


@app.get("/")
def home():
    return {
        "project": settings.PROJECT_NAME,
        "message": "Know What Matters. Preserve What May Disappear.",
        "status": "System Online",
    }