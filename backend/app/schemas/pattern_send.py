from pydantic import BaseModel, Field
from app.models.pattern import Pattern


class SendPatternRequest(BaseModel):
    """Request to send a pattern to a Maschine device."""
    pattern: Pattern = Field(..., description="Generated pattern object")
    expansion_id: str = Field(..., description="Expansion ID (e.g., 'complete-14-bundle')")
    device: str = Field(..., description="Target device (maschine_mk3 or maschine_plus)")
    pattern_id: str = Field(default="", description="Optional pattern identifier")


class SendPatternResponse(BaseModel):
    """Response after sending pattern to device."""
    status: str = Field(..., description="Send status (sent, error)")
    device: str = Field(..., description="Target device")
    timestamp: float = Field(..., description="Send timestamp")
    pattern_id: str = Field(default="", description="Pattern identifier")
    message_count: int = Field(default=0, description="Number of MIDI messages sent")
