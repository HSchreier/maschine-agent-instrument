from pydantic import BaseModel, Field
from typing import List


class MIDIDevice(BaseModel):
    id: int = Field(..., description="Device ID")
    name: str = Field(..., description="Device name")
    vendor: str = Field(default="Native Instruments", description="Device vendor")
    connected: bool = Field(default=True, description="Device connection status")
    type: str = Field(default="maschine", description="Device type (maschine, maschine+, etc)")


class ListDevicesResponse(BaseModel):
    devices: List[MIDIDevice] = Field(default_factory=list, description="Available MIDI devices")
    last_refresh: float = Field(..., description="Timestamp of last device refresh")


class SendPatternRequest(BaseModel):
    device_id: int = Field(..., description="Target device ID")
    pattern: dict = Field(..., description="Pattern data (8x16 grid, style, tempo, etc)")


class SendPatternResponse(BaseModel):
    status: str = Field(..., description="Send status (sent, error)")
    device: int = Field(..., description="Device ID")
    timestamp: float = Field(..., description="Send timestamp")
    message_count: int = Field(default=0, description="Number of MIDI messages sent")
    error: str = Field(default="", description="Error message if status is error")
