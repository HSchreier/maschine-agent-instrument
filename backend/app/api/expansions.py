from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_session
from app.models import Expansion
from app.schemas import ExpansionResponse

router = APIRouter()

@router.get("/expansions", response_model=list[ExpansionResponse])
async def list_expansions(
    skip: int = 0,
    limit: int = 50,
    session: AsyncSession = Depends(get_session)
):
    result = await session.execute(
        select(Expansion).offset(skip).limit(limit)
    )
    expansions = result.scalars().all()
    return expansions

@router.get("/expansions/{expansion_id}", response_model=ExpansionResponse)
async def get_expansion(
    expansion_id: str,
    session: AsyncSession = Depends(get_session)
):
    result = await session.execute(
        select(Expansion).where(Expansion.id == expansion_id)
    )
    expansion = result.scalars().first()
    if not expansion:
        raise HTTPException(status_code=404, detail="Expansion not found")
    return expansion
