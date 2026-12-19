from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db import get_db
from app.services.expansion_service import ExpansionService
from app.schemas.expansion import LibraryPresetsResponse

router = APIRouter(prefix="/api/v1/library", tags=["library"])


@router.get("/presets", response_model=LibraryPresetsResponse)
def list_presets(
    search: str | None = Query(None, description="Search term for name or description"),
    genre: str | None = Query(None, description="Filter by genre"),
    mood: str | None = Query(None, description="Filter by mood"),
    limit: int = Query(20, ge=1, le=200, description="Number of results to return"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    db: Session = Depends(get_db),
) -> LibraryPresetsResponse:
    """
    List all 114 Maschine Expansions with optional filtering and pagination.

    **Query Parameters:**
    - `search`: Search in expansion name and description
    - `genre`: Filter by genre (e.g., 'techno', 'house', 'hip-hop')
    - `mood`: Filter by mood (e.g., 'dark', 'energetic', 'smooth')
    - `limit`: Number of results (1-100, default 20)
    - `offset`: Pagination offset (default 0)

    **Response:**
    - `total`: Total matching expansions
    - `results`: Array of expansion objects
    - `facets`: Available genres and moods for filtering
    """
    return ExpansionService.search_expansions(
        db=db,
        search=search,
        genre=genre,
        mood=mood,
        limit=limit,
        offset=offset,
    )
