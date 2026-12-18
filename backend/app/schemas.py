from pydantic import BaseModel
from datetime import datetime
from typing import List, Dict, Optional


class PatternCreate(BaseModel):
    prompt: str
    expansion_id: str
    bpm: int = 120
    swing: int = 0


class PatternResponse(BaseModel):
    id: str
    prompt: str
    expansion_id: str
    midi_data: Dict
    bpm: int
    swing: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ExpansionResponse(BaseModel):
    id: str
    name: str
    category: str
    description: Optional[str] = None
    drum_sounds: List[str]
    color_hex: str
    native_instruments_id: Optional[str] = None

    class Config:
        from_attributes = True


class UserPatternResponse(BaseModel):
    id: str
    user_id: str
    name: str
    expansion_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
