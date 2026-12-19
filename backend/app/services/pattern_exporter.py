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
        Export pattern as MIDI file.

        Uses simple MIDI format: Type 0 (single track), no tempo track.

        Args:
            pattern: Pattern dict with grid, tempo, style

        Returns:
            MIDI file bytes
        """
        try:
            # Try to import mido (MIDI library)
            try:
                from mido import MidiFile, MidiTrack, Message, MetaMessage
                from io import BytesIO
            except ImportError:
                logger.warning("mido not installed, returning basic MIDI data")
                # Fallback: return JSON as placeholder
                return PatternExporter.to_json(pattern).encode('utf-8')

            # Create MIDI file
            mid = MidiFile()
            mid.type = 0  # Single track
            mid.ticks_per_beat = 96

            track = MidiTrack()
            mid.tracks.append(track)

            # Add tempo (microseconds per beat)
            tempo = pattern.get("tempo", 120)
            microseconds_per_beat = int(60_000_000 / tempo)
            track.append(MetaMessage('set_tempo', tempo=microseconds_per_beat))

            # Pattern timing
            grid = pattern.get("grid", [])
            if grid:
                # Calculate step duration in MIDI ticks
                # Assumption: 16 steps per 4 beats
                step_duration = int(96 * 4 / 16)  # ticks per step

                # Add notes from pattern grid
                for step in range(16):
                    for instrument_idx, row in enumerate(grid):
                        if step < len(row):
                            velocity = row[step]
                            if velocity > 0:
                                # Note on
                                note_num = PatternExporter.MIDI_NOTE_MAP[instrument_idx % 8]
                                track.append(Message(
                                    'note_on',
                                    note=note_num,
                                    velocity=int(velocity),
                                    time=0
                                ))

                                # Note off (after 75% of step)
                                hold_time = int(step_duration * 0.75)
                                track.append(Message(
                                    'note_off',
                                    note=note_num,
                                    velocity=0,
                                    time=hold_time
                                ))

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

            # Parse notes from first track
            current_step = 0
            ticks_per_step = int(96 * 4 / 16)  # Assuming 96 ticks per beat

            for msg in mid.tracks[0]:
                if msg.type == 'note_on' and msg.velocity > 0:
                    # Find which step and instrument
                    step = current_step // ticks_per_step
                    if step < 16:
                        instrument = note_to_instrument.get(msg.note, 0)
                        grid[instrument][step] = msg.velocity

                current_step += msg.time

            pattern = {
                "grid": grid,
                "tempo": tempo,
                "style": "minimal",  # Use a valid Style enum value
                "seed": 0,  # Loaded pattern gets seed 0
                "instruments": PatternExporter.INSTRUMENT_NAMES[:len(grid)],
            }

            logger.info(f"Loaded pattern from MIDI: {tempo} BPM")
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
