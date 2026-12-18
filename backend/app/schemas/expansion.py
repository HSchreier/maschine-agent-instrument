from pydantic import BaseModel
from typing import Optional
from app.models.expansion import ExpansionStatus


class ExpansionBase(BaseModel):
    id: str
    name: str
    description: str
    genres: list[str]
    moods: list[str]
    sound_count: int
    size_gb: float
    demo_count: int
    status: ExpansionStatus
    image_url: Optional[str] = None
    preview_url: Optional[str] = None


class ExpansionResponse(ExpansionBase):
    class Config:
        from_attributes = True


class UserExpansionPreferenceBase(BaseModel):
    expansion_id: str
    favorite: bool = False


class UserExpansionPreferenceResponse(UserExpansionPreferenceBase):
    id: int

    class Config:
        from_attributes = True


class LibraryPresetsResponse(BaseModel):
    total: int
    results: list[ExpansionResponse]
    facets: dict[str, list[str]]
