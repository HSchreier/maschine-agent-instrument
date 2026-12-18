from sqlalchemy import Column, String, Integer, JSON, DateTime, Boolean
from datetime import datetime
import uuid
from app.database import Base

class Pattern(Base):
    __tablename__ = "patterns"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    prompt = Column(String(500), nullable=False)
    expansion_id = Column(String(100), nullable=False)
    midi_data = Column(JSON, nullable=False)
    bpm = Column(Integer, default=120)
    swing = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
