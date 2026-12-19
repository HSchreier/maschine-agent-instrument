"""
MIDI Pattern Sender Service

Sends drum patterns to Maschine via MIDI with proper timing and multi-channel routing.
Handles note scheduling and velocity mapping.
"""

import logging
import time
from typing import Dict, List, Tuple, Any, Optional

logger = logging.getLogger(__name__)


class MIDIPatternSender:
    """
    Sends drum patterns to Maschine hardware via MIDI.

    Features:
    - Multi-channel routing (8 instruments to 8 MIDI channels)
    - Proper MIDI timing and velocity mapping
    - Error handling and device validation
    """

    # Maschine pad to MIDI note mapping (C1-D#2)
    MIDI_NOTE_MAP = [
        36,  # Pad 1 (bottom-left) → C1
        38,  # Pad 2 → D1
        42,  # Pad 3 → F#1
        46,  # Pad 4 → A#1
        43,  # Pad 5 → G1
        45,  # Pad 6 → A1
        41,  # Pad 7 → E1
        49,  # Pad 8 → C#2
    ]

    # MIDI status bytes
    NOTE_ON = 0x90
    NOTE_OFF = 0x80

    def __init__(self, midi_device_manager):
        """
        Initialize pattern sender.

        Args:
            midi_device_manager: MIDIDeviceManager instance
        """
        self.midi_manager = midi_device_manager
        self.current_device_id = None
        self.message_delay_ms = 5  # delay between MIDI messages

    def send_pattern(  # noqa: C901
        self,
        device_id: int,
        pattern: Dict[str, Any],
        channels: Optional[List[int]] = None
    ) -> Dict[str, Any]:
        """
        Send pattern to Maschine via MIDI.

        Pattern grid is split across MIDI channels:
        - Instrument 0 → Channel 1
        - Instrument 1 → Channel 2
        - ... up to 8 channels

        Args:
            device_id: MIDI device ID
            pattern: Pattern dict with grid and tempo
            channels: Optional list of channels to use (default 1-8)

        Returns:
            Dict with status, message count, timing info
        """
        try:
            # Validate MIDI is initialized
            if self.midi_manager.midiout is None:
                raise RuntimeError("MIDI output not initialized")

            # Validate inputs
            if not self.midi_manager.validate_device(device_id):
                raise ValueError(f"Invalid device ID: {device_id}")

            if not self._validate_pattern(pattern):
                raise ValueError("Invalid pattern format")

            # Default to channels 1-8
            if channels is None:
                channels = list(range(1, 9))

            # Open device - force refresh first to catch hotplug changes
            try:
                self.midi_manager.midiout.open_port(device_id)
                self.current_device_id = device_id
            except Exception as e:
                # Likely stale device ID after hotplug - force refresh and retry
                logger.warning(f"Failed to open device {device_id}: {e}. Refreshing device list...")
                self.midi_manager.get_available_devices(force_refresh=True)
                raise ValueError(f"Device {device_id} unavailable or disconnected: {e}")

            # Generate MIDI messages
            messages = self._pattern_to_midi_messages(pattern, channels)

            # Send messages
            message_count = 0
            for msg, delay_ms in messages:
                try:
                    self.midi_manager.midiout.send_message(msg)
                    message_count += 1

                    if delay_ms > 0:
                        time.sleep(delay_ms / 1000.0)

                except Exception as e:
                    logger.warning(f"Failed to send MIDI message: {e}")

            self.midi_manager.midiout.close_port()

            logger.info(f"Sent {message_count} MIDI messages to device {device_id}")

            return {
                "status": "sent",
                "device_id": device_id,
                "message_count": message_count,
                "timestamp": time.time(),
                "pattern_name": pattern.get("name", "Pattern"),
                "tempo": pattern.get("tempo", 120)
            }

        except Exception as e:
            logger.error(f"Error sending pattern: {e}")
            try:
                self.midi_manager.midiout.close_port()
            except Exception:
                pass
            raise

    def _pattern_to_midi_messages(
        self,
        pattern: Dict[str, Any],
        channels: List[int]
    ) -> List[Tuple[Tuple, int]]:
        """
        Convert pattern grid to MIDI messages with timing.

        Args:
            pattern: Pattern dict with grid and tempo
            channels: List of MIDI channels to use

        Returns:
            List of (message_tuple, delay_ms) tuples
        """
        messages: List[Tuple[Tuple[Any, ...], int]] = []
        grid = pattern.get("grid", [])
        tempo = pattern.get("tempo", 120)

        if not grid:
            return messages

        # Calculate timing
        beat_duration_ms = (60000 / tempo)  # milliseconds per beat
        step_duration_ms = beat_duration_ms / 4  # 16 steps = 4 beats

        # Generate notes for each step
        for step in range(16):
            step_messages = []

            for instrument_idx, row in enumerate(grid):
                if step >= len(row):
                    continue

                velocity = int(row[step])
                if velocity < 1 or velocity > 127:
                    continue

                # Map instrument to channel
                channel_idx = min(instrument_idx, len(channels) - 1)
                channel = channels[channel_idx]
                midi_note = self.MIDI_NOTE_MAP[instrument_idx % 8]

                # Note On
                note_on = (self.NOTE_ON | (channel - 1), midi_note, velocity)
                step_messages.append((note_on, 0))

                # Note Off (after 75% of step)
                hold_time_ms = int(step_duration_ms * 0.75)
                note_off = (self.NOTE_OFF | (channel - 1), midi_note, 0)
                step_messages.append((note_off, hold_time_ms))

            # Add step messages to output
            for idx, (msg, hold_ms) in enumerate(step_messages):
                # First message in step starts at step time
                if idx == 0:
                    delay = int(step_duration_ms) if step > 0 else 0
                else:
                    delay = hold_ms
                messages.append((msg, delay))

        return messages

    def _validate_pattern(self, pattern: Dict[str, Any]) -> bool:
        """
        Validate pattern has required fields.

        Args:
            pattern: Pattern to validate

        Returns:
            True if valid
        """
        if not isinstance(pattern, dict):
            return False

        grid = pattern.get("grid", [])
        if not isinstance(grid, list) or len(grid) == 0:
            return False

        # Check grid is 2D array of numbers
        for row in grid:
            if not isinstance(row, list):
                return False
            for velocity in row:
                if not isinstance(velocity, (int, float)):
                    return False
                if not (0 <= velocity <= 127):
                    return False

        tempo = pattern.get("tempo")
        if not isinstance(tempo, (int, float)) or not (20 <= tempo <= 300):
            return False

        return True

    def set_message_delay(self, delay_ms: int) -> None:
        """
        Set delay between MIDI messages.

        Args:
            delay_ms: Milliseconds between messages
        """
        self.message_delay_ms = max(0, delay_ms)
