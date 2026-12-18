from fastapi import APIRouter
from app.services.guide_service import GuideService
from app.schemas.guide import GenerateGuideRequest, GenerateGuideResponse

router = APIRouter(prefix="/api/v1/guide", tags=["guide"])


@router.post("/generate", response_model=GenerateGuideResponse)
def generate_guide(request: GenerateGuideRequest) -> GenerateGuideResponse:
    """
    Generate a 6-step interactive project guide.

    This endpoint creates a step-by-step guide for using a generated pattern
    with a specific Maschine expansion.

    **Request body:**
    ```json
    {
      "style": "techno",
      "tempo": 128,
      "expansion_id": "complete-14-bundle",
      "expansion_name": "Komplete 14 Bundle"
    }
    ```

    **Response (200 OK):**
    ```json
    {
      "steps": [
        {
          "step_number": 1,
          "title": "Load Expansion",
          "content": "<div>...</div>",
          "action": "load_expansion",
          "details": { ... }
        },
        ...
      ],
      "total_steps": 6,
      "metadata": {
        "style": "techno",
        "tempo": 128,
        "expansion_id": "complete-14-bundle",
        "expansion_name": "Komplete 14 Bundle"
      }
    }
    ```

    **Steps included:**
    1. Load Expansion
    2. Select Kit or Instrument
    3. Configure Pattern
    4. Generate Pattern
    5. Fine-tune Velocities (Optional)
    6. Send to Device

    **Performance:**
    - Response time: < 50ms (all content pre-rendered)
    - Format: HTML step content with metadata
    """
    return GuideService.generate_guide(
        style=request.style,
        tempo=request.tempo,
        expansion_id=request.expansion_id,
        expansion_name=request.expansion_name,
    )
