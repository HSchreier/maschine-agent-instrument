from pydantic import BaseModel, Field
from typing import Optional


class GuideStep(BaseModel):
    """A single step in a project guide."""
    step_number: int = Field(..., ge=1, le=6, description="Step number (1-6)")
    title: str = Field(..., description="Step title")
    content: str = Field(..., description="HTML content for the step")
    action: str = Field(..., description="Machine-readable action identifier")
    details: dict = Field(default_factory=dict, description="Step-specific metadata")


class GenerateGuideRequest(BaseModel):
    """Request to generate a project guide."""
    style: str = Field(..., description="Pattern style (techno, house, tech_house, minimal, dnb)")
    tempo: int = Field(..., ge=20, le=300, description="Tempo in BPM")
    expansion_id: str = Field(..., description="Expansion ID (e.g., 'complete-14-bundle')")
    expansion_name: str = Field(..., description="Human-readable expansion name")


class GenerateGuideResponse(BaseModel):
    """Response with multi-step project guide."""
    steps: list[GuideStep] = Field(..., description="Array of guide steps")
    total_steps: int = Field(..., description="Total number of steps")
    metadata: dict = Field(default_factory=dict, description="Guide metadata")

    class Config:
        from_attributes = True
