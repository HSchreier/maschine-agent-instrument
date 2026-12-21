"""
Tests for PatternExporter service
"""

import pytest
import json
from app.services.pattern_exporter import PatternExporter


@pytest.fixture
def sample_pattern():
    """Create sample test pattern"""
    return {
        "name": "Test Pattern",
        "tempo": 120,
        "style": "techno",
        "grid": [
            [100, 0, 80, 0, 100, 0, 100, 0, 100, 0, 100, 0, 100, 0, 100, 0],  # Kick
            [0, 0, 100, 0, 0, 0, 100, 0, 0, 0, 100, 0, 0, 0, 100, 0],           # Snare
            [0, 50, 0, 50, 0, 50, 0, 50, 0, 50, 0, 50, 0, 50, 0, 50],           # Hi-Hat
            [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],                   # Tom 1
        ]
    }


class TestPatternExporter:
    """Test PatternExporter service"""

    def test_to_json_format(self, sample_pattern):
        """Test JSON export produces valid JSON"""
        json_str = PatternExporter.to_json(sample_pattern)
        data = json.loads(json_str)

        assert data['name'] == 'Test Pattern'
        assert data['tempo'] == 120
        assert data['style'] == 'techno'
        assert 'grid' in data
        assert 'created_at' in data

    def test_to_json_includes_midi_notes(self, sample_pattern):
        """Test JSON includes MIDI note mapping"""
        json_str = PatternExporter.to_json(sample_pattern)
        data = json.loads(json_str)

        assert 'midi_notes' in data
        assert len(data['midi_notes']) == 4  # 4 instruments
        assert data['midi_notes'][0] == 36  # Kick = C1

    def test_to_text_format(self, sample_pattern):
        """Test text export produces readable format"""
        text = PatternExporter.to_text(sample_pattern)

        assert 'Test Pattern' in text
        assert '120 BPM' in text
        assert 'Kick' in text
        assert 'Snare' in text
        assert 'GRID' in text

    def test_to_text_visualization(self, sample_pattern):
        """Test text includes grid visualization"""
        text = PatternExporter.to_text(sample_pattern)

        # Should have visual characters
        assert '█' in text or '▪' in text or '·' in text

    def test_to_midi_returns_bytes(self, sample_pattern):
        """Test MIDI export returns bytes"""
        midi_bytes = PatternExporter.to_midi(sample_pattern)

        # Should be bytes
        assert isinstance(midi_bytes, bytes)

    def test_validate_pattern_valid(self, sample_pattern):
        """Test validation accepts valid pattern"""
        assert PatternExporter.validate_pattern(sample_pattern) is True

    def test_validate_pattern_missing_grid(self, sample_pattern):
        """Test validation rejects pattern without grid"""
        pattern = sample_pattern.copy()
        del pattern['grid']
        assert PatternExporter.validate_pattern(pattern) is False

    def test_validate_pattern_missing_tempo(self, sample_pattern):
        """Test validation rejects pattern without tempo"""
        pattern = sample_pattern.copy()
        del pattern['tempo']
        assert PatternExporter.validate_pattern(pattern) is False

    def test_validate_pattern_empty_grid(self, sample_pattern):
        """Test validation rejects pattern with empty grid"""
        pattern = sample_pattern.copy()
        pattern['grid'] = []
        assert PatternExporter.validate_pattern(pattern) is False

    def test_validate_pattern_invalid_velocity(self, sample_pattern):
        """Test validation rejects invalid velocities"""
        pattern = sample_pattern.copy()
        pattern['grid'][0] = [128, 0, 0]  # Invalid velocity > 127
        assert PatternExporter.validate_pattern(pattern) is False

    def test_midi_note_mapping(self):
        """Test MIDI note mapping is correct"""
        expected = [36, 38, 42, 46, 43, 45, 41, 49]
        assert PatternExporter.MIDI_NOTE_MAP == expected

    def test_instrument_names_complete(self):
        """Test all 8 instrument names defined"""
        assert len(PatternExporter.INSTRUMENT_NAMES) == 8
        assert PatternExporter.INSTRUMENT_NAMES[0] == 'Kick'
        assert PatternExporter.INSTRUMENT_NAMES[1] == 'Snare'

    def test_midi_roundtrip(self, sample_pattern):
        """Test pattern can be exported to MIDI and loaded back"""
        # Export to MIDI
        midi_bytes = PatternExporter.to_midi(sample_pattern)
        assert isinstance(midi_bytes, bytes)
        assert len(midi_bytes) > 0

        # Load from MIDI
        loaded = PatternExporter.from_midi(midi_bytes)

        # Verify loaded pattern has correct structure
        assert 'grid' in loaded
        assert 'tempo' in loaded
        assert 'style' in loaded
        assert 'seed' in loaded
        assert loaded['tempo'] == sample_pattern['tempo']
        assert len(loaded['grid']) == 8  # 8 instruments
        assert len(loaded['grid'][0]) == 16  # 16 steps

    def test_from_midi_preserves_tempo(self, sample_pattern):
        """Test MIDI load preserves tempo"""
        midi_bytes = PatternExporter.to_midi(sample_pattern)
        loaded = PatternExporter.from_midi(midi_bytes)

        assert loaded['tempo'] == 120

    def test_from_midi_returns_valid_pattern(self, sample_pattern):
        """Test loaded pattern passes validation"""
        midi_bytes = PatternExporter.to_midi(sample_pattern)
        loaded = PatternExporter.from_midi(midi_bytes)

        # Remove name and other non-required fields
        pattern_dict = {k: v for k, v in loaded.items() if k in ['grid', 'tempo', 'style']}
        assert PatternExporter.validate_pattern(pattern_dict) is True
