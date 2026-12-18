from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_session
from app.models import Pattern
from app.schemas import PatternCreate, PatternResponse
from app.services import pattern_service

router = APIRouter()

@router.post("/patterns/generate", response_model=PatternResponse)
async def generate_pattern(
    request: PatternCreate,
    session: AsyncSession = Depends(get_session)
):
    pattern = await pattern_service.generate_pattern(request, session)
    return pattern

@router.get("/patterns/{pattern_id}", response_model=PatternResponse)
async def get_pattern(
    pattern_id: str,
    session: AsyncSession = Depends(get_session)
):
    result = await session.execute(
        select(Pattern).where(Pattern.id == pattern_id)
    )
    pattern = result.scalars().first()
    if not pattern:
        raise HTTPException(status_code=404, detail="Pattern not found")
    return pattern

@router.post("/patterns/{pattern_id}/export")
async def export_pattern(
    pattern_id: str,
    session: AsyncSession = Depends(get_session)
):
    result = await session.execute(
        select(Pattern).where(Pattern.id == pattern_id)
    )
    pattern = result.scalars().first()
    if not pattern:
        raise HTTPException(status_code=404, detail="Pattern not found")

    midi_bytes = await pattern_service.export_midi(pattern)
    return {"midi_data": midi_bytes.hex(), "filename": f"pattern_{pattern_id}.mid"}

@router.get("/user/patterns")
async def get_user_patterns(
    user_id: str,
    session: AsyncSession = Depends(get_session)
):
    result = await session.execute(
        select(Pattern).where(Pattern.user_id == user_id)
    )
    patterns = result.scalars().all()
    return patterns

@router.post("/user/patterns/save")
async def save_pattern(
    pattern_id: str,
    name: str,
    user_id: str,
    session: AsyncSession = Depends(get_session)
):
    result = await session.execute(
        select(Pattern).where(Pattern.id == pattern_id)
    )
    pattern = result.scalars().first()
    if not pattern:
        raise HTTPException(status_code=404, detail="Pattern not found")

    return {"saved": True, "pattern_id": pattern_id, "name": name}
