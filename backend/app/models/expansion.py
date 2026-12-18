from sqlalchemy import Column, String, Integer, Text, JSON
from app.database import Base

class Expansion(Base):
    __tablename__ = "expansions"

    id = Column(String(100), primary_key=True)
    name = Column(String(200), nullable=False, unique=True)
    category = Column(String(100), nullable=False)
    description = Column(Text)
    drum_sounds = Column(JSON, nullable=False)
    color_hex = Column(String(7), nullable=False)
    native_instruments_id = Column(String(100))
