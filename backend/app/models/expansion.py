from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, JSON, Enum as SQLEnum
from sqlalchemy.sql import func
from app.db import Base
import enum as py_enum


class ExpansionStatus(str, py_enum.Enum):
    INSTALLED = "installed"
    OWNED = "owned"
    AVAILABLE = "available"


class Expansion(Base):
    __tablename__ = "expansions"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(Text)
    genres = Column(JSON, default=[])
    moods = Column(JSON, default=[])
    sound_count = Column(Integer)
    size_gb = Column(Float)
    demo_count = Column(Integer)
    status = Column(SQLEnum(ExpansionStatus), default=ExpansionStatus.AVAILABLE, index=True)  # type: ignore
    image_url = Column(String, nullable=True)
    preview_url = Column(String, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now(), server_default=func.now())


class UserExpansionPreference(Base):
    __tablename__ = "user_expansion_preferences"

    id = Column(Integer, primary_key=True, autoincrement=True)
    expansion_id = Column(String, index=True, unique=True)
    favorite = Column(Boolean, default=False)
    last_accessed = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now(), server_default=func.now())
