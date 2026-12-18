from fastapi import APIRouter

from app.models.pattern import GenerateRequest, Pattern
from app.services.pattern_gen import generate_pattern

router = APIRouter(prefix="/api/v1/patterns", tags=["patterns"])


@router.post("/generate", response_model=Pattern)
def generate(request: GenerateRequest) -> Pattern:
    return generate_pattern(style=request.style, tempo=request.tempo, seed=request.seed)
