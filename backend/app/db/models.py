# app/db/models.py
import uuid
from sqlalchemy import Column, String, DateTime, func
from sqlalchemy.dialects.postgresql import UUID, JSONB
from app.db.base import Base

class Repository(Base):
    __tablename__ = "repositories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    source_url = Column(String, nullable=True)
    status = Column(String, nullable=False, default="queued")
    files_ir = Column(JSONB, nullable=True)
    dependency_graph = Column(JSONB, nullable=True)
    risks = Column(JSONB, nullable=True)
    metrics = Column(JSONB, nullable=True)
    error_message = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())