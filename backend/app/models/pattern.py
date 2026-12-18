from enum import Enum

from pydantic import BaseModel, Field

INSTRUMENTS = ["kick", "snare", "clap", "tom", "perc", "closed_hat", "open_hat", "bass"]
STEPS = 16


class Style(str, Enum):
    TECHNO = "techno"
    HOUSE = "house"
    TECH_HOUSE = "tech_house"
    MINIMAL = "minimal"
    DNB = "dnb"


class GenerateRequest(BaseModel):
    style: Style
    tempo: int = Field(ge=20, le=300)
    seed: int | None = None


class Pattern(BaseModel):
    style: Style
    tempo: int
    seed: int
    instruments: list[str] = INSTRUMENTS
    grid: list[list[int]] = Field(
        description="8 instruments x 16 steps, each cell is a MIDI velocity 0-127 (0 = off)"
    )
