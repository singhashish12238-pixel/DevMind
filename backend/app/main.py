from fastapi import FastAPI
from app.core.config import settings
from app.api.repositories import router as repositories_router

app = FastAPI(title=settings.app_name)
app.include_router(repositories_router)

@app.get("/health")
def health_check():
    return {"status": "ok"}