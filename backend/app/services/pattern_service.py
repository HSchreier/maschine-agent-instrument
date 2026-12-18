from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Pattern
from app.schemas import PatternCreate
import random
import io

async def generate_pattern(request: PatternCreate, session: AsyncSession) -> Pattern:
    midi_data = generate_8x16_grid()

    pattern = Pattern(
        prompt=request.prompt,
        expansion_id=request.expansion_id,
        midi_data=midi_data,
        bpm=request.bpm,
        swing=request.swing
    )

    session.add(pattern)
    await session.commit()
    await session.refresh(pattern)

    return pattern

def generate_8x16_grid() -> dict:
    grid = []
    for row in range(8):
        row_data = []
        for col in range(16):
            row_data.append(random.choice([True, False, False]))
        grid.append(row_data)

    return {"grid": grid, "rows": 8, "cols": 16}

async def export_midi(pattern: Pattern) -> bytes:
    try:
        import mido
    except ImportError:
        return pattern.midi_data.get("grid", [])

    mid = mido.MidiFile()
    track = mido.MidiTrack()
    mid.tracks.append(track)

    grid = pattern.midi_data.get("grid", [])

    for col in range(len(grid[0]) if grid else 0):
        for row in range(len(grid)):
            if grid[row][col]:
                note = 36 + row
                track.append(mido.Message('note_on', note=note, velocity=100, time=0))
                track.append(mido.Message('note_off', note=note, velocity=0, time=240))

    output = io.BytesIO()
    mid.save(file=output)

    return output.getvalue()
