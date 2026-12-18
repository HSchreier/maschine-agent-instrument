import random
import io
from typing import Dict, List

from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Pattern
from app.schemas import PatternCreate


DRUM_PATTERNS = {
    "kick": [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    "snare": [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    "hihat": [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    "tom": [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
}

PATTERN_STYLES = {
    "fast": {"density": 0.5, "swing": 10},
    "slow": {"density": 0.3, "swing": 5},
    "tight": {"density": 0.4, "swing": 0},
    "groove": {"density": 0.45, "swing": 15},
}


async def generate_pattern(request: PatternCreate, session: AsyncSession) -> Pattern:
    midi_data = generate_intelligent_pattern(request.prompt)

    pattern = Pattern(
        prompt=request.prompt,
        expansion_id=request.expansion_id,
        midi_data=midi_data,
        bpm=request.bpm,
        swing=request.swing,
    )

    session.add(pattern)
    await session.commit()
    await session.refresh(pattern)

    return pattern


def generate_intelligent_pattern(prompt: str) -> Dict:
    prompt_lower = prompt.lower()

    style = "groove"
    if "fast" in prompt_lower or "quick" in prompt_lower:
        style = "fast"
    elif "slow" in prompt_lower:
        style = "slow"
    elif "tight" in prompt_lower or "crisp" in prompt_lower:
        style = "tight"

    style_config = PATTERN_STYLES.get(style, PATTERN_STYLES["groove"])
    density = style_config["density"]

    grid = []
    for row in range(8):
        row_data = []
        for col in range(16):
            if row == 0 and "kick" in prompt_lower:
                row_data.append(DRUM_PATTERNS["kick"][col])
            elif row == 1 and "snare" in prompt_lower:
                row_data.append(DRUM_PATTERNS["snare"][col])
            elif row == 2 and ("hihat" in prompt_lower or "hat" in prompt_lower):
                row_data.append(DRUM_PATTERNS["hihat"][col])
            elif row == 3 and "tom" in prompt_lower:
                row_data.append(DRUM_PATTERNS["tom"][col])
            else:
                row_data.append(random.random() < density)
        grid.append(row_data)

    return {"grid": grid, "rows": 8, "cols": 16, "style": style}


async def export_midi(pattern: Pattern) -> bytes:
    try:
        import mido
    except ImportError:
        return bytes()

    mid = mido.MidiFile()
    track = mido.MidiTrack()
    mid.tracks.append(track)

    grid: List[List[bool]] = pattern.midi_data.get("grid", [])
    bpm = getattr(pattern, "bpm", 120)

    ppq = 480
    beat_duration = int((60000 / bpm) / 1000 * ppq)
    step_duration = beat_duration // 4

    for col in range(len(grid[0]) if grid else 0):
        for row in range(len(grid)):
            if grid[row][col]:
                note = 36 + row
                track.append(
                    mido.Message("note_on", note=note, velocity=100, time=0)
                )
                track.append(
                    mido.Message("note_off", note=note, velocity=0, time=step_duration)
                )

    output = io.BytesIO()
    mid.save(file=output)
    output.seek(0)

    return output.getvalue()
