import logging
import sys
import threading
import time
from typing import Dict, List
import rtmidi

logger = logging.getLogger(__name__)


def is_maschine_device(port_name: str) -> bool:
    """Check if a port name matches Maschine identifiers (case-insensitive)."""
    port_lower = port_name.lower()
    maschine_identifiers = ('maschine', 'native instruments', 'ni maschine')
    return any(identifier in port_lower for identifier in maschine_identifiers)


class MIDIException(Exception):
    """Base class for MIDI errors."""
    pass


class DeviceNotFound(MIDIException):
    """Device disconnected or invalid."""
    pass


class MIDISendError(MIDIException):
    """Failed to send message."""
    pass


class MIDIManager:
    """
    Manages MIDI device enumeration and pattern sending.

    Features:
    - Device hotplug detection with caching
    - Automatic Maschine device filtering
    - Error handling with custom exceptions
    - Logging for debugging
    """

    REFRESH_INTERVAL = 5.0  # Seconds
    # Maschine device identifiers (case-insensitive)
    MASCHINE_IDENTIFIERS = (
        'maschine',
        'native instruments',
        'ni maschine',  # Shorthand
    )

    def __init__(self):
        self.cache: Dict = {}
        self._last_refresh = 0.0
        self.midiout = None
        self._cache_lock = threading.Lock()  # Protect cache from concurrent access
        try:
            # Use CoreMIDI explicitly on macOS for consistency
            if sys.platform == 'darwin':
                try:
                    rtapi = rtmidi.API_COREMIDI
                    self.midiout = rtmidi.MidiOut(rtapi=rtapi)
                    logger.info("MIDI output initialized with CoreMIDI on macOS")
                except AttributeError:
                    # Fallback if API_COREMIDI not available
                    self.midiout = rtmidi.MidiOut()
                    logger.info("MIDI output initialized (default API)")
            else:
                self.midiout = rtmidi.MidiOut()
                logger.info(f"MIDI output initialized for {sys.platform}")
        except Exception as e:
            error_msg = str(e).lower()
            if 'permission' in error_msg or 'access' in error_msg:
                logger.error(f"MIDI permission denied: {e}. Check System Preferences → Security & Privacy.")
            elif 'coremidi' in error_msg:
                logger.error(f"CoreMIDI unavailable: {e}. Install XCode Command Line Tools.")
            else:
                logger.warning(f"Failed to initialize MIDI output: {e}")

    def get_available_devices(self, force_refresh: bool = False) -> Dict:
        """
        Get available MIDI devices with caching and hotplug detection (thread-safe).

        Args:
            force_refresh: Force refresh device list even if cache is valid

        Returns:
            Dict with 'devices', 'timestamp', 'maschine_devices'
        """
        now = time.time()

        with self._cache_lock:
            # Check if cache is still valid
            if not force_refresh and self.cache and (now - self._last_refresh) < self.REFRESH_INTERVAL:
                return self.cache

            # Return empty list if MIDI output not initialized, but DON'T cache it
            # (user may grant permissions or reconnect later)
            if self.midiout is None:
                logger.warning("MIDI output not initialized - cannot enumerate devices")
                return {
                    'devices': [],
                    'maschine_devices': [],
                    'timestamp': now
                }

            # Refresh device list
            try:
                ports = self.midiout.get_ports()
                maschine_devices = self._filter_maschine(ports)

                self.cache = {
                    'devices': [
                        {
                            'id': i,
                            'name': port,
                            'vendor': 'Native Instruments',
                            'connected': True,
                            'type': 'maschine'
                        }
                        for i, port in enumerate(ports)
                    ],
                    'maschine_devices': maschine_devices,
                    'timestamp': now
                }
                self._last_refresh = now

                logger.info(f"Device refresh: {len(ports)} total, {len(maschine_devices)} Maschine devices")
                return self.cache

            except Exception as e:
                logger.error(f"Failed to enumerate MIDI devices: {e}")
                # Return empty on error (don't cache)
                return {
                    'devices': [],
                    'maschine_devices': [],
                    'timestamp': now
                }

    def _filter_maschine(self, ports: List[str]) -> List[Dict]:
        """Filter for Native Instruments Maschine devices (case-insensitive)."""
        maschine_devices = []
        for i, port in enumerate(ports):
            # Use shared filter function for consistency
            if is_maschine_device(port):
                port_lower = port.lower()
                # Prefer MIDI Out ports, but include both for compatibility
                if 'in' not in port_lower or 'out' in port_lower:
                    maschine_devices.append({
                        'id': i,
                        'name': port,
                        'vendor': 'Native Instruments',
                        'connected': True,
                        'type': 'maschine'
                    })
        return maschine_devices  # noqa: E501

    def validate_device(self, device_id: int) -> bool:
        """Check if device ID is valid and device exists."""
        devices = self.get_available_devices()
        return 0 <= device_id < len(devices['devices'])

    def send_pattern(self, device_id: int, pattern: Dict) -> Dict:
        """
        Send pattern to Maschine device.

        Args:
            device_id: Target device ID
            pattern: Pattern dict with 'grid', 'style', 'tempo', etc

        Returns:
            Dict with 'status', 'device', 'timestamp', 'message_count'

        Raises:
            DeviceNotFound: If device not available
            MIDISendError: If send fails
        """
        if self.midiout is None:
            raise MIDISendError("MIDI output not initialized")

        # Force refresh device list immediately before send to catch hotplug changes
        devices = self.get_available_devices(force_refresh=True)
        if device_id >= len(devices['devices']):
            msg = f"Device {device_id} not found "
            msg += f"(only {len(devices['devices'])} devices available)"
            raise DeviceNotFound(msg)

        try:
            # Open device
            self.midiout.open_port(device_id)
            logger.info(f"Opened MIDI device {device_id}")

            # Convert pattern to MIDI messages
            messages = self._pattern_to_midi(pattern)

            # Send messages
            for msg, delay_ms in messages:
                try:
                    self.midiout.send_message(msg)
                except Exception as e:
                    raise MIDISendError(f"Failed to send MIDI message: {e}")

                # Small delay between messages (convert ms to seconds)
                if delay_ms > 0:
                    time.sleep(delay_ms / 1000.0)

            logger.info(f"Successfully sent {len(messages)} MIDI messages to device {device_id}")

            return {
                'status': 'sent',
                'device': device_id,
                'timestamp': time.time(),
                'message_count': len(messages)
            }

        except (DeviceNotFound, MIDISendError):
            raise
        except Exception as e:
            logger.error(f"Unexpected error sending pattern: {e}")
            raise MIDISendError(f"Unexpected error: {e}")
        finally:
            try:
                self.midiout.close_port()
            except Exception:  # nosec - safe to ignore close errors
                pass

    def _pattern_to_midi(self, pattern: Dict) -> List[tuple]:
        """
        Convert pattern grid to MIDI messages.

        Pattern structure:
        {
            'grid': [[velocity, ...], ...],  # 8 instruments x 16 steps
            'tempo': int,
            'style': str
        }

        Returns:
            List of (message, delay_ms) tuples
            message: (status_byte, note, velocity)
        """
        messages: List[tuple] = []

        grid = pattern.get('grid', [])
        tempo = pattern.get('tempo', 120)

        if not grid or len(grid) == 0:
            return messages

        # Calculate timing
        step_duration_ms = (60000 / tempo) / 4  # Quarter note

        # Maschine MIDI protocol
        CHANNEL = 1
        NOTE_ON = 0x90 | (CHANNEL - 1)
        NOTE_OFF = 0x80 | (CHANNEL - 1)

        # Send all notes
        for step in range(16):
            for instrument in range(min(8, len(grid))):
                row = grid[instrument]
                if step < len(row):
                    velocity = row[step]

                    # Only send if velocity > 0
                    if velocity > 0 and 0 <= velocity <= 127:
                        # Note on
                        note = instrument * 2 + (step % 2)
                        note = note % 128  # Ensure valid MIDI note

                        msg_on = (NOTE_ON, note, int(velocity))
                        messages.append((msg_on, int(step_duration_ms)))

                        # Note off (after hold time)
                        msg_off = (NOTE_OFF, note, 0x40)
                        messages.append((msg_off, int(step_duration_ms * 0.75)))

        return messages
