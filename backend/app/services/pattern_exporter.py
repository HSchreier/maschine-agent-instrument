"""
Pattern Exporter Service

Export drum patterns in multiple formats:
- JSON (structured data)
- MIDI (.mid file)
- Text (human-readable)
"""

import json
import logging
from typing import Dict, List, Any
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
                import mido
                from mido import MidiFile, MidiTrack, Message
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
            track.append(Message('set_tempo', tempo=microseconds_per_beat))

            # Pattern timing
            grid = pattern.get("grid", [])
            if not grid:
                return mid.save()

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
            return mid.save()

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
            lines.append(f"Time: 4/4 (16 steps)")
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
