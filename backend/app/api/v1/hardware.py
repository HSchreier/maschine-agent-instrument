import logging
import threading
from fastapi import APIRouter, HTTPException
from app.models.hardware import (
    ListDevicesResponse,
    SendPatternRequest,
    SendPatternResponse,
    MIDIDevice
)
from app.services.midi_device_manager import (
    MIDIManager,
    DeviceNotFound,
    MIDISendError
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/hardware", tags=["hardware"])

# Global MIDI manager instance with thread safety
_midi_manager: MIDIManager | None = None
_midi_manager_lock = threading.Lock()


def get_midi_manager() -> MIDIManager:
    """Get or create MIDI manager singleton (thread-safe)."""
    global _midi_manager
    if _midi_manager is None:
        with _midi_manager_lock:
            # Double-check pattern: verify again inside lock
            if _midi_manager is None:
                _midi_manager = MIDIManager()
                logger.info("MIDI manager singleton created")
    return _midi_manager


@router.get("/devices", response_model=ListDevicesResponse)
def list_devices():
    """
    GET /api/v1/hardware/devices

    List available MIDI devices with Maschine filtering.

    Response: 200 OK
    {
        "devices": [
            {
                "id": 0,
                "name": "Maschine MIDI Out",
                "vendor": "Native Instruments",
                "connected": true,
                "type": "maschine"
            }
        ],
        "last_refresh": 1703001000.123
    }
    """
    try:
        manager = get_midi_manager()
        devices_data = manager.get_available_devices()

        # Convert to Pydantic models
        devices = [
            MIDIDevice(**device)
            for device in devices_data['devices']
        ]

        return ListDevicesResponse(
            devices=devices,
            last_refresh=devices_data['timestamp']
        )
    except Exception as e:
        logger.error(f"Error listing devices: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/send", response_model=SendPatternResponse)
def send_pattern(request: SendPatternRequest):
    """
    POST /api/v1/hardware/send

    Send a pattern to Maschine device via MIDI.

    Request:
    {
        "device_id": 0,
        "pattern": {
            "grid": [[...], ...],
            "style": "techno",
            "tempo": 128
        }
    }

    Response: 200 OK
    {
        "status": "sent",
        "device": 0,
        "timestamp": 1703001234.567,
        "message_count": 128
    }

    Response: 400 Bad Request
    {
        "status": "error",
        "device": 0,
        "timestamp": 1703001234.567,
        "message_count": 0,
        "error": "Device not found"
    }
    """
    try:
        manager = get_midi_manager()
        result = manager.send_pattern(request.device_id, request.pattern)

        return SendPatternResponse(
            status=result['status'],
            device=result['device'],
            timestamp=result['timestamp'],
            message_count=result['message_count']
        )

    except DeviceNotFound as e:
        logger.warning(f"Device not found: {e}")
        raise HTTPException(status_code=404, detail=str(e))

    except MIDISendError as e:
        logger.error(f"MIDI send error: {e}")
        raise HTTPException(status_code=503, detail=str(e))

    except Exception as e:
        logger.error(f"Unexpected error sending pattern: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/refresh")
def refresh_devices():
    """
    POST /api/v1/hardware/refresh

    Force refresh the device list (useful for hotplug detection).

    Response: 200 OK
    {
        "devices": [...],
        "last_refresh": 1703001000.123
    }
    """
    try:
        manager = get_midi_manager()
        devices_data = manager.get_available_devices(force_refresh=True)

        devices = [
            MIDIDevice(**device)
            for device in devices_data['devices']
        ]

        return ListDevicesResponse(
            devices=devices,
            last_refresh=devices_data['timestamp']
        )
    except Exception as e:
        logger.error(f"Error refreshing devices: {e}")
        raise HTTPException(status_code=500, detail=str(e))
