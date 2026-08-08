import uuid
from datetime import datetime
from pydantic import BaseModel, HttpUrl

class RepositoryCreateFromUrl(BaseModel):
    source_url: HttpUrl

class RepositoryResponse(BaseModel):
    id: uuid.UUID
    name: str
    source_url: str | None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True