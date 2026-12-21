"""
Pattern Exporter Service

Export drum patterns in multiple formats:
- JSON (structured data)
- MIDI (.mid file)
- Text (human-readable)
"""

import json
import logging
from typing import Dict, Any
from datetime import datetime

logger = logging.getLogger(__name__)


class PatternExporter:
    """
    Exports drum patterns in various formats.

    Supports: JSON, MIDI, and text formats for compatibility
    with different tools and workflows.
    """

    # MIDI note mapping for Maschine pads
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

    # Instrument names
    INSTRUMENT_NAMES = [
        "Kick",
        "Snare",
        "Hi-Hat",
        "Tom 1",
        "Tom 2",
        "Tom 3",
        "Clap",
        "Perc"
    ]

    # Instrument-specific note duration ratios by preset
    DURATION_PRESETS = {
        "default": [
            0.75,  # Kick: 75% of step (longer decay)
            0.25,  # Snare: 25% of step (punchy)
            0.1,   # Hi-Hat: 10% of step (crisp click)
            0.4,   # Tom 1: 40% of step (medium)
            0.4,   # Tom 2: 40% of step (medium)
            0.4,   # Tom 3: 40% of step (medium)
            0.3,   # Clap: 30% of step (decay)
            0.2,   # Perc: 20% of step (short)
        ],
        "punchy": [
            0.5,   # Kick: shorter
            0.2,   # Snare: very short
            0.08,  # Hi-Hat: crisp click
            0.25,  # Tom: shorter
            0.25,  # Tom: shorter
            0.25,  # Tom: shorter
            0.2,   # Clap: short
            0.15,  # Perc: very short
        ],
        "sustain": [
            0.9,   # Kick: longer decay
            0.4,   # Snare: longer
            0.2,   # Hi-Hat: longer click
            0.6,   # Tom: longer
            0.6,   # Tom: longer
            0.6,   # Tom: longer
            0.5,   # Clap: longer decay
            0.4,   # Perc: longer
        ],
        "balanced": [
            0.65,  # Kick: medium-long
            0.3,   # Snare: medium-short
            0.15,  # Hi-Hat: medium click
            0.35,  # Tom: medium
            0.35,  # Tom: medium
            0.35,  # Tom: medium
            0.25,  # Clap: medium
            0.18,  # Perc: medium-short
        ],
    }

    # Backward compatibility
    INSTRUMENT_DURATIONS = DURATION_PRESETS["default"]

    # MIDI timing: 480 ticks per beat provides 5x finer resolution than 96 TPB
    # This allows sub-millisecond accuracy for drum machines and matches DAW standards
    TICKS_PER_BEAT = 480

    # Swing/Shuffle timing offsets (as fraction of 1/16th note)
    # Even steps (0, 2, 4...) stay on grid
    # Odd steps (1, 3, 5...) are shifted by this amount
    SWING_AMOUNTS = {
        0.0: "None",      # No swing
        0.1: "Light",     # 10% swing (subtle)
        0.25: "Medium",   # 25% swing (Maschine default-ish)
        0.33: "Heavy",    # 33% swing (triplet feel)
    }

    @staticmethod
    def _normalize_velocity(velocity: int) -> int:
        """Normalize velocity to valid MIDI range (1-127)."""
        return int(max(1, min(127, velocity)))

    @staticmethod
    def _get_durations(preset: str = "default") -> list[float]:
        """Get note durations for a preset."""
        return PatternExporter.DURATION_PRESETS.get(preset, PatternExporter.DURATION_PRESETS["default"])

    @staticmethod
    def _apply_swing(step: int, ticks_per_step: int, swing: float = 0.0) -> int:
        """
        Apply swing/shuffle timing offset to a step.

        Args:
            step: Step number (0-15)
            ticks_per_step: Base ticks per step
            swing: Swing amount (0.0 to 0.5, where 0.5 = triplet feel)

        Returns:
            Adjusted tick position
        """
        if swing <= 0.0:
            return step * ticks_per_step

        # Odd steps (1, 3, 5...) get shifted forward
        if step % 2 == 1:
            return step * ticks_per_step + int(ticks_per_step * swing)
        else:
            return step * ticks_per_step

    @staticmethod
    def to_json(pattern: Dict[str, Any]) -> str:
        """
        Export pattern as JSON.

        Args:
            pattern: Pattern dict with grid, tempo, style

        Returns:
            JSON string
        """
        try:
            export_data = {
                "name": pattern.get("name", "Pattern"),
                "tempo": pattern.get("tempo", 120),
                "style": pattern.get("style", "unknown"),
                "time_signature": "4/4",
                "created_at": datetime.now().isoformat(),
                "grid": pattern.get("grid", []),
                "instruments": PatternExporter.INSTRUMENT_NAMES[:len(pattern.get("grid", []))],
                "midi_notes": PatternExporter.MIDI_NOTE_MAP[:len(pattern.get("grid", []))],
                "steps": 16,
                "metadata": {
                    "exported_by": "Maschine Agent Instrument v0.1.0",
                    "format_version": "1.0"
                }
            }

            return json.dumps(export_data, indent=2)

        except Exception as e:
            logger.error(f"Error exporting to JSON: {e}")
            raise

    @staticmethod
    def to_midi(pattern: Dict[str, Any]) -> bytes:
        """
        Export pattern as MIDI file compatible with Maschine.

        - Uses MIDI channel 10 (0x9) for drum sounds (GM standard)
        - 480 ticks per beat for sub-millisecond accuracy
        - 16 steps per bar with 120 ticks per step
        - Instrument-specific note durations for realistic sound
        - Swing/shuffle support (optional, 0.0-0.5 range)
        - Proper event ordering with absolute timing conversion

        Args:
            pattern: Pattern dict with:
                - grid: 2D list of velocities (8 instruments × 16 steps)
                - tempo: BPM (default 120)
                - style: Pattern style string
                - swing: Optional swing amount (0.0=none, 0.25=medium, 0.33=heavy)

        Returns:
            MIDI file bytes
        """
        try:
            from mido import MidiFile, MidiTrack, Message, MetaMessage
            from io import BytesIO
        except ImportError:
            logger.error("mido not installed, cannot export MIDI")
            raise

        try:
            mid = MidiFile()
            mid.type = 0  # Single track
            mid.ticks_per_beat = PatternExporter.TICKS_PER_BEAT

            track = MidiTrack()
            mid.tracks.append(track)

            # Set tempo
            tempo = pattern.get("tempo", 120)
            microseconds_per_beat = int(60_000_000 / tempo)
            track.append(MetaMessage('set_tempo', tempo=microseconds_per_beat))

            grid = pattern.get("grid", [])
            if not grid or len(grid) == 0:
                # Empty pattern - add end of track
                track.append(MetaMessage('end_of_track', time=0))
                buffer = BytesIO()
                mid.save(file=buffer)
                return buffer.getvalue()

            # Calculate timing: 16 steps per 4 beats at high resolution
            # 480 ticks/beat * 4 beats / 16 steps = 120 ticks per step
            ticks_per_step = int(PatternExporter.TICKS_PER_BEAT * 4 / 16)  # 120 ticks

            # Get swing amount from pattern (0.0 = no swing, 0.25 = medium, etc.)
            swing = pattern.get("swing", 0.0)
            if not isinstance(swing, (int, float)):
                swing = 0.0
            swing = max(0.0, min(0.5, swing))  # Clamp to 0.0-0.5 range

            # Get duration preset from pattern
            duration_preset = pattern.get("duration_preset", "default")
            if not isinstance(duration_preset, str):
                duration_preset = "default"
            durations = PatternExporter._get_durations(duration_preset)

            # Build note events with absolute timing
            events = []  # List of (absolute_time, message)

            for step in range(16):
                # Apply swing/shuffle timing to odd steps
                step_start_time = PatternExporter._apply_swing(step, ticks_per_step, swing)

                for instrument_idx, row in enumerate(grid):
                    if step >= len(row):
                        continue

                    velocity = row[step]
                    if velocity <= 0:
                        continue

                    # Map to MIDI note (8 instruments)
                    note_num = PatternExporter.MIDI_NOTE_MAP[instrument_idx % 8]
                    velocity_int = PatternExporter._normalize_velocity(velocity)

                    # Get instrument-specific duration ratio from preset
                    duration_ratio = durations[instrument_idx % 8]
                    note_hold_ticks = int(ticks_per_step * duration_ratio)

                    # Note on at step start (channel 9 = drum channel)
                    events.append((
                        step_start_time,
                        Message('note_on', note=note_num, velocity=velocity_int, channel=9)
                    ))

                    # Note off after instrument-specific hold time
                    note_off_time = step_start_time + note_hold_ticks
                    events.append((
                        note_off_time,
                        Message('note_off', note=note_num, velocity=0, channel=9)
                    ))

            # Sort events by absolute time
            events.sort(key=lambda x: x[0])

            # Convert to relative timing and add to track
            current_time = 0
            for abs_time, message in events:
                relative_time = abs_time - current_time
                message.time = relative_time
                track.append(message)
                current_time = abs_time

            # Add end of track marker at pattern end
            pattern_end_time = 16 * ticks_per_step
            end_of_track_time = pattern_end_time - current_time
            track.append(MetaMessage('end_of_track', time=end_of_track_time))

            # Save to bytes
            buffer = BytesIO()
            mid.save(file=buffer)
            return buffer.getvalue()

        except Exception as e:
            logger.error(f"Error exporting to MIDI: {e}")
            raise

    @staticmethod
    def to_text(pattern: Dict[str, Any]) -> str:
        """
        Export pattern as human-readable text.

        Args:
            pattern: Pattern dict with grid, tempo, style

        Returns:
            Text representation
        """
        try:
            lines = []
            lines.append("=" * 60)
            lines.append("MASCHINE PATTERN EXPORT")
            lines.append("=" * 60)
            lines.append("")

            # Header
            lines.append(f"Pattern: {pattern.get('name', 'Untitled')}")
            lines.append(f"Style: {pattern.get('style', 'unknown')}")
            lines.append(f"Tempo: {pattern.get('tempo', 120)} BPM")
            lines.append("Time: 4/4 (16 steps)")
            lines.append(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            lines.append("")

            # Grid visualization
            grid = pattern.get("grid", [])
            if grid:
                lines.append("GRID (Velocity 0-127):")
                lines.append("-" * 60)

                for instrument_idx, row in enumerate(grid):
                    instrument_name = PatternExporter.INSTRUMENT_NAMES[instrument_idx % 8]
                    midi_note = PatternExporter.MIDI_NOTE_MAP[instrument_idx % 8]

                    # Build row visualization
                    row_visual = []
                    for step_idx in range(16):
                        if step_idx < len(row):
                            velocity = row[step_idx]
                            if velocity == 0:
                                row_visual.append("  ·  ")
                            elif velocity < 43:
                                row_visual.append("  ▪  ")
                            elif velocity < 85:
                                row_visual.append("  █  ")
                            else:
                                row_visual.append("  ██ ")
                        else:
                            row_visual.append("  ·  ")

                    # Print row
                    midi_text = f"[{midi_note:2d}]"
                    inst_text = f"{instrument_name:8s}"
                    grid_text = " ".join(row_visual)
                    lines.append(f"{inst_text} {midi_text}  {grid_text}")

                lines.append("")
                lines.append("Legend:  · = off  ▪ = soft  █ = medium  ██ = loud")

            lines.append("")
            lines.append("=" * 60)
            lines.append("Use in Maschine or import .mid file into your DAW")
            lines.append("=" * 60)

            return "\n".join(lines)

        except Exception as e:
            logger.error(f"Error exporting to text: {e}")
            raise

    @staticmethod
    def from_midi(midi_bytes: bytes) -> Dict[str, Any]:
        """
        Import pattern from MIDI file bytes.

        Uses absolute timing accumulation to avoid precision loss through
        integer division. Finds closest grid step for each note event.

        Args:
            midi_bytes: MIDI file content as bytes

        Returns:
            Pattern dict with grid, tempo, style, name
        """
        try:
            from mido import MidiFile
            from io import BytesIO
        except ImportError:
            logger.error("mido not installed, cannot load MIDI files")
            raise

        try:
            # Parse MIDI file
            mid = MidiFile(file=BytesIO(midi_bytes))

            # Extract tempo from first track
            tempo = 120  # default
            for msg in mid.tracks[0]:
                if msg.type == 'set_tempo':
                    tempo = int(60_000_000 / msg.tempo)
                    break

            # Initialize 8-instrument grid with 16 steps each
            grid = [[0] * 16 for _ in range(8)]

            # Map MIDI notes to instruments
            note_to_instrument = {
                PatternExporter.MIDI_NOTE_MAP[i]: i
                for i in range(8)
            }

            # Calculate timing from MIDI file's ticks_per_beat
            ticks_per_beat = mid.ticks_per_beat or PatternExporter.TICKS_PER_BEAT
            ticks_per_step = int(ticks_per_beat * 4 / 16)

            # Parse notes from first track using absolute timing
            absolute_ticks = 0  # Accumulate absolute time, not relative

            for msg in mid.tracks[0]:
                # Accumulate absolute time from relative message timing
                absolute_ticks += msg.time

                if msg.type == 'note_on' and msg.velocity > 0:
                    # Find closest grid step (round to nearest step)
                    # This preserves timing precision without truncation
                    step = round(absolute_ticks / ticks_per_step)

                    if 0 <= step < 16:
                        instrument = note_to_instrument.get(msg.note, 0)
                        # Keep highest velocity if note already exists
                        grid[instrument][step] = max(grid[instrument][step], msg.velocity)

            pattern = {
                "grid": grid,
                "tempo": tempo,
                "style": "minimal",  # Use a valid Style enum value
                "seed": 0,  # Loaded pattern gets seed 0
                "instruments": PatternExporter.INSTRUMENT_NAMES[:len(grid)],
            }

            logger.info(f"Loaded pattern from MIDI: {tempo} BPM, {ticks_per_beat} TPB")
            return pattern

        except Exception as e:
            logger.error(f"Error loading MIDI file: {e}")
            raise

    @staticmethod
    def validate_pattern(pattern: Dict[str, Any]) -> bool:
        """
        Validate pattern has required fields and valid values.

        Args:
            pattern: Pattern dict to validate

        Returns:
            True if valid, False otherwise
        """
        required_fields = ["grid", "tempo", "style"]
        if not all(field in pattern for field in required_fields):
            return False

        # Grid must not be empty
        if not pattern["grid"]:
            return False

        # Validate velocities are in valid MIDI range (0-127)
        grid = pattern["grid"]
        for row in grid:
            for velocity in row:
                if not isinstance(velocity, (int, float)) or velocity < 0 or velocity > 127:
                    return False

        return True
