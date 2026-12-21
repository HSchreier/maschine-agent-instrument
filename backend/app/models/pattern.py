from enum import Enum
from datetime import datetime

from pydantic import BaseModel, Field

INSTRUMENTS = ["kick", "snare", "clap", "tom", "perc", "closed_hat", "open_hat", "bass"]
STEPS = 16


class Style(str, Enum):
    TECHNO = "techno"
    HOUSE = "house"
    TECH_HOUSE = "tech_house"
    MINIMAL = "minimal"
    DNB = "dnb"


class DurationPreset(str, Enum):
    """Note duration presets for different drum machine feels."""
    DEFAULT = "default"      # Standard: kick 75%, snare 25%, hi-hat 10%, etc.
    PUNCHY = "punchy"        # Shorter all-around: kick 50%, snare 20%, hi-hat 8%
    SUSTAIN = "sustain"      # Longer decay: kick 90%, snare 40%, hi-hat 20%
    BALANCED = "balanced"    # Middle ground: kick 65%, snare 30%, hi-hat 15%


class GenerateRequest(BaseModel):
    style: Style
    tempo: int = Field(ge=20, le=300)
    seed: int | None = None

    # Optional MIDI features
    swing: float = Field(0.0, ge=0.0, le=0.5, description="Swing amount for pattern")
    duration_preset: DurationPreset = Field(DurationPreset.DEFAULT, description="Note duration preset")
    name: str = Field("Untitled", description="Pattern name")
    tags: list[str] = Field(default_factory=list, description="User tags")


class Pattern(BaseModel):
    style: Style
    tempo: int
    seed: int
    instruments: list[str] = INSTRUMENTS
    grid: list[list[int]] = Field(
        description="8 instruments x 16 steps, each cell is a MIDI velocity 0-127 (0 = off)"
    )

    # MIDI Features (New in Phase 1)
    swing: float = Field(0.0, ge=0.0, le=0.5, description="Swing/shuffle amount (0.0=none, 0.25=medium, 0.33=heavy)")
    duration_preset: DurationPreset = Field(DurationPreset.DEFAULT, description="Note duration preset for drums")
    name: str = Field("Untitled", description="Pattern name")

    # Metadata
    created_at: datetime | None = Field(None, description="Pattern creation timestamp")
    tags: list[str] = Field(default_factory=list, description="User tags (e.g., 'techno', '4-on-floor')")
