from sqlalchemy import Column, String, Integer, JSON, DateTime, ForeignKey
from datetime import datetime
import uuid
from app.database import Base

class UserPattern(Base):
    __tablename__ = "user_patterns"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(100), nullable=False)
    pattern_id = Column(String(36), ForeignKey("patterns.id"))
    name = Column(String(200), nullable=False)
    midi_data = Column(JSON, nullable=False)
    expansion_id = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
