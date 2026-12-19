"""
Hardware Monitor Service

Monitors Maschine USB connection status with polling.
Provides device detection and connection state tracking.
"""

import logging
import time
from typing import Dict, List, Optional
from dataclasses import dataclass, field
from datetime import datetime

logger = logging.getLogger(__name__)


@dataclass
class DeviceInfo:
    """Information about a connected MIDI device"""
    id: int
    name: str
    connected: bool
    last_seen: datetime = field(default_factory=datetime.now)
    last_communication: Optional[datetime] = None


class HardwareMonitor:
    """
    Monitors Maschine hardware connection status.

    Uses polling to detect USB connection/disconnection.
    Provides current status and device information.
    """

    POLLING_INTERVAL = 5.0  # seconds
    DEVICE_TIMEOUT = 15.0   # seconds before marking disconnected

    def __init__(self, midi_device_manager):
        """
        Initialize hardware monitor.

        Args:
            midi_device_manager: MIDIDeviceManager instance for device queries
        """
        self.midi_manager = midi_device_manager
        self.devices: Dict[int, DeviceInfo] = {}
        self.last_poll = 0.0
        self._poll_thread = None
        self._is_monitoring = False

    def poll_devices(self) -> List[DeviceInfo]:
        """
        Poll for available MIDI devices.

        Returns:
            List of connected device info objects
        """
        try:
            devices_data = self.midi_manager.get_available_devices()
            detected_devices = devices_data.get('devices', [])

            current_time = time.time()
            self.last_poll = current_time

            # Update device list
            updated_devices = {}
            for device_data in detected_devices:
                device_id = device_data['id']
                device_name = device_data['name']

                if device_id in self.devices:
                    # Device was already tracked
                    device_info = self.devices[device_id]
                    device_info.last_seen = datetime.now()
                    device_info.connected = True
                else:
                    # New device detected
                    device_info = DeviceInfo(
                        id=device_id,
                        name=device_name,
                        connected=True,
                        last_seen=datetime.now()
                    )
                    logger.info(f"Device detected: {device_name}")

                updated_devices[device_id] = device_info

            # Mark missing devices as disconnected (after timeout)
            for device_id, device_info in self.devices.items():
                if device_id not in updated_devices:
                    if device_info.connected:
                        time_since_seen = (datetime.now() - device_info.last_seen).total_seconds()
                        if time_since_seen > self.DEVICE_TIMEOUT:
                            device_info.connected = False
                            logger.warning(f"Device disconnected: {device_info.name}")
                        else:
                            updated_devices[device_id] = device_info
                else:
                    updated_devices[device_id] = device_info

            self.devices = updated_devices
            return list(self.devices.values())

        except Exception as e:
            logger.error(f"Error polling devices: {e}")
            return list(self.devices.values())

    def is_maschine_connected(self) -> bool:
        """
        Quick check if any Maschine device is connected.

        Returns:
            True if at least one Maschine device is connected
        """
        for device in self.devices.values():
            if device.connected and ('Maschine' in device.name or 'Native Instruments' in device.name):
                return True
        return False

    def get_connected_devices(self) -> List[DeviceInfo]:
        """
        Get all currently connected devices.

        Returns:
            List of connected device info objects
        """
        return [d for d in self.devices.values() if d.connected]

    def get_maschine_devices(self) -> List[DeviceInfo]:
        """
        Get Maschine-specific devices.

        Returns:
            List of Maschine device info objects
        """
        maschine_devices = []
        for device in self.devices.values():
            if 'Maschine' in device.name or 'Native Instruments' in device.name:
                maschine_devices.append(device)
        return maschine_devices

    def get_status(self) -> Dict:
        """
        Get current hardware status.

        Returns:
            Dict with connection status and device info
        """
        maschine_devices = self.get_maschine_devices()
        connected_maschine = [d for d in maschine_devices if d.connected]

        if connected_maschine:
            primary = connected_maschine[0]
            status = "connected"
            message = f"Connected to {primary.name}"
        elif maschine_devices:
            status = "disconnected"
            message = "Maschine disconnected"
        else:
            status = "not_found"
            message = "No Maschine found"

        return {
            "status": status,
            "connected": len(connected_maschine) > 0,
            "device_count": len(connected_maschine),
            "devices": [
                {
                    "id": d.id,
                    "name": d.name,
                    "connected": d.connected,
                    "last_seen": d.last_seen.isoformat() if d.last_seen else None
                }
                for d in maschine_devices
            ],
            "message": message,
            "last_poll": self.last_poll
        }

    def mark_communication(self, device_id: int) -> None:
        """
        Mark that communication occurred with a device.

        Args:
            device_id: Device ID that received communication
        """
        if device_id in self.devices:
            self.devices[device_id].last_communication = datetime.now()
