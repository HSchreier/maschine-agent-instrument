from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models.pattern import GenerateRequest, Pattern
from app.services.pattern_gen import generate_pattern
from app.db import get_db
from app.services.midi_device_manager import MIDIManager, DeviceNotFound, MIDISendError
from app.schemas.pattern_send import SendPatternRequest, SendPatternResponse

router = APIRouter(prefix="/api/v1/patterns", tags=["patterns"])

# Global MIDI manager instance
_midi_manager: MIDIManager | None = None


def get_midi_manager() -> MIDIManager:
    """Get or create MIDI manager singleton."""
    global _midi_manager
    if _midi_manager is None:
        _midi_manager = MIDIManager()
    return _midi_manager


@router.post("/generate", response_model=Pattern)
def generate(request: GenerateRequest) -> Pattern:
    return generate_pattern(style=request.style, tempo=request.tempo, seed=request.seed)


@router.post("/send", response_model=SendPatternResponse)
def send_pattern(
    request: SendPatternRequest,
    db: Session = Depends(get_db),
) -> SendPatternResponse:
    """
    Send a generated pattern to a Maschine device via MIDI.

    **Request body:**
    ```json
    {
      "pattern": {
        "style": "techno",
        "tempo": 128,
        "seed": 42,
        "instruments": ["kick", "snare", ...],
        "grid": [...]
      },
      "expansion_id": "complete-14-bundle",
      "device": "maschine_mk3"
    }
    ```

    **Response (200 OK):**
    ```json
    {
      "status": "sent",
      "device": "maschine_mk3",
      "timestamp": "2026-12-18T14:30:00Z",
      "pattern_id": "pattern_abc123",
      "message_count": 128
    }
    ```

    **Supported devices:**
    - `maschine_mk3` — Maschine MK3
    - `maschine_plus` — Maschine+

    **Performance:**
    - Send time: < 100ms
    - Format: MIDI note-on/note-off with velocity
    """
    try:
        manager = get_midi_manager()

        # Send pattern via MIDI
        result = manager.send_pattern(0, request.pattern.model_dump())

        return SendPatternResponse(
            status="sent",
            device=request.device,
            timestamp=float(result.get("timestamp", 0.0)),
            pattern_id=request.pattern_id,
            message_count=result.get("message_count", 0),
        )

    except DeviceNotFound as e:
        raise HTTPException(status_code=404, detail=f"Device not found: {e}")

    except MIDISendError as e:
        raise HTTPException(status_code=503, detail=f"MIDI send error: {e}")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {e}")
