"""Parse Claude responses into actual MIDI patterns."""

import re
from typing import Optional
from dataclasses import dataclass


@dataclass
class PatternData:
    """Generated pattern data."""
    pattern: list[int]
    metadata: dict
    steps: int = 16
    tracks: int = 8
    bpm: int = 120


class PatternParser:
    """Parse Claude suggestions into MIDI patterns."""

    # MIDI notes for 8-pad Maschine layout
    MIDI_MAP = {
        "kick": 36,
        "snare": 38,
        "hihat": 42,
        "tom_h": 48,
        "tom_m": 47,
        "tom_l": 45,
        "perc": 44,
        "bass": 35,
    }

    def __init__(self):
        """Initialize pattern parser."""
        self.patterns = {
            "4_on_floor": self._generate_kick_4_on_floor,
            "2_4_snare": self._generate_snare_2_4,
            "hihat_eighths": self._generate_hihat_eighths,
            "hihat_rolls": self._generate_hihat_rolls,
            "sparse_kick": self._generate_sparse_kick,
            "minimal": self._generate_minimal,
        }

    def parse_claude_response(
        self,
        description: str,
        response: str,
        bpm: int = 120,
    ) -> PatternData:
        """
        Parse Claude response into pattern data.

        Args:
            description: User's pattern description
            response: Claude's suggested pattern
            bpm: Tempo

        Returns:
            PatternData with generated MIDI pattern
        """
        # Analyze description and response to determine pattern type
        pattern_type = self._detect_pattern_type(description, response)

        # Generate pattern
        generator = self.patterns.get(pattern_type, self._generate_default)
        pattern_array = generator(bpm)

        return PatternData(
            steps=16,
            tracks=8,
            bpm=bpm,
            pattern=pattern_array,
            metadata={
                "created_by": "Claude",
                "description": description,
                "pattern_type": pattern_type,
                "notes": response[:200],
            },
        )

    def _detect_pattern_type(self, description: str, response: str) -> str:
        """Detect which pattern type to generate based on description."""
        combined = (description + " " + response).lower()

        if "4_on_floor" in combined or ("4" in combined and "floor" in combined):
            return "4_on_floor"
        elif "minimal" in combined or "sparse" in combined or "hypnotic" in combined:
            return "minimal"
        elif "hihat" in combined and "roll" in combined:
            return "hihat_rolls"
        elif "hihat" in combined or "hat" in combined:
            return "hihat_eighths"
        elif "snare" in combined and ("2" in combined or "4" in combined):
            return "2_4_snare"
        elif "sparse" in combined or "kick" in combined:
            return "sparse_kick"
        else:
            return "default"

    def _generate_kick_4_on_floor(self, bpm: int) -> list[int]:
        """Generate classic 4-on-the-floor kick pattern."""
        pattern = [0] * 128
        kick = self.MIDI_MAP["kick"]

        # Every 4 steps (quarter notes on 16-step pattern)
        for step in [0, 4, 8, 12]:
            pattern[step] = kick
            # Add some velocity variation
            if step in [0, 8]:
                pattern[step + 64] = kick  # Duplicate in second octave for variation

        # Add some ghost snares
        snare = self.MIDI_MAP["snare"]
        for step in [4, 12]:
            pattern[step + 32] = snare

        return pattern

    def _generate_snare_2_4(self, bpm: int) -> list[int]:
        """Generate snare on 2 and 4 pattern."""
        pattern = [0] * 128

        # Kick pattern (every 4 steps)
        kick = self.MIDI_MAP["kick"]
        for step in [0, 4, 8, 12]:
            pattern[step] = kick

        # Snare on 2 and 4 (steps 4 and 12)
        snare = self.MIDI_MAP["snare"]
        pattern[4] = snare
        pattern[12] = snare

        # Ghost snares (quieter)
        for step in [2, 6, 10, 14]:
            pattern[step + 32] = snare // 2

        return pattern

    def _generate_hihat_eighths(self, bpm: int) -> list[int]:
        """Generate closed hi-hat on eighth notes."""
        pattern = [0] * 128

        # Kick pattern
        kick = self.MIDI_MAP["kick"]
        for step in [0, 4, 8, 12]:
            pattern[step] = kick

        # Hi-hats on every 2 steps (eighth notes)
        hihat = self.MIDI_MAP["hihat"]
        for step in range(0, 16, 2):
            pattern[step + 48] = hihat

        return pattern

    def _generate_hihat_rolls(self, bpm: int) -> list[int]:
        """Generate hi-hat rolls."""
        pattern = [0] * 128

        # Kick pattern
        kick = self.MIDI_MAP["kick"]
        for step in [0, 4, 8, 12]:
            pattern[step] = kick

        # Snare
        snare = self.MIDI_MAP["snare"]
        pattern[4] = snare
        pattern[12] = snare

        # Hi-hat rolls (faster, every step in second half)
        hihat = self.MIDI_MAP["hihat"]
        for step in range(8, 16):
            pattern[step + 48] = hihat

        return pattern

    def _generate_sparse_kick(self, bpm: int) -> list[int]:
        """Generate sparse kick pattern."""
        pattern = [0] * 128

        kick = self.MIDI_MAP["kick"]
        # Only a few kick hits
        pattern[0] = kick
        pattern[8] = kick
        pattern[12] = kick

        return pattern

    def _generate_minimal(self, bpm: int) -> list[int]:
        """Generate minimal hypnotic pattern."""
        pattern = [0] * 128

        kick = self.MIDI_MAP["kick"]
        hihat = self.MIDI_MAP["hihat"]

        # Single kick on first step
        pattern[0] = kick

        # Minimal hi-hat
        pattern[6] = hihat
        pattern[14] = hihat

        return pattern

    def _generate_default(self, bpm: int) -> list[int]:
        """Generate default house pattern."""
        pattern = [0] * 128

        kick = self.MIDI_MAP["kick"]
        snare = self.MIDI_MAP["snare"]
        hihat = self.MIDI_MAP["hihat"]

        # Kick on 1, 2, 3, 4
        for step in [0, 4, 8, 12]:
            pattern[step] = kick

        # Snare on 2 and 4
        pattern[4] = snare
        pattern[12] = snare

        # Hi-hats
        for step in range(0, 16, 2):
            pattern[step + 48] = hihat

        return pattern
