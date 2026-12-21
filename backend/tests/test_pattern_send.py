import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


@pytest.fixture
def valid_pattern():
    """Generate a valid pattern object."""
    return {
        "style": "techno",
        "tempo": 128,
        "seed": 42,
        "instruments": ["kick", "snare", "clap", "tom", "perc", "closed_hat", "open_hat", "bass"],
        "grid": [
            [120, 0, 0, 0, 90, 0, 0, 0, 110, 0, 0, 0, 70, 0, 0, 0],
            [0, 0, 0, 0, 0, 90, 0, 0, 0, 0, 0, 90, 0, 0, 0, 0],
            [0, 0, 100, 0, 0, 0, 100, 0, 0, 0, 100, 0, 0, 0, 100, 0],
            [0, 85, 0, 85, 0, 85, 0, 85, 0, 85, 0, 85, 0, 85, 0, 85],
            [65, 0, 0, 65, 0, 0, 65, 0, 0, 65, 0, 0, 65, 0, 0, 65],
            [110, 0, 110, 0, 110, 0, 110, 0, 110, 0, 110, 0, 110, 0, 110, 0],
            [0, 0, 0, 0, 90, 0, 0, 0, 0, 0, 0, 0, 90, 0, 0, 0],
            [70, 0, 0, 70, 0, 0, 70, 0, 0, 70, 0, 0, 70, 0, 0, 70],
        ],
    }


class TestPatternSend:
    """Tests for pattern send endpoint."""

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_success(self, mock_get_manager, valid_pattern):
        """Test successful pattern send."""
        mock_manager = MagicMock()
        mock_manager.send_pattern.return_value = {
            "status": "sent",
            "device": 0,
            "timestamp": 1703001234.567,
            "message_count": 128
        }
        mock_get_manager.return_value = mock_manager

        payload = {
            "pattern": valid_pattern,
            "expansion_id": "complete-14-bundle",
            "device": "maschine_mk3",
            "pattern_id": "pat_123"
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "sent"
        assert data["device"] == "maschine_mk3"
        assert data["pattern_id"] == "pat_123"
        assert data["message_count"] == 128

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_to_maschine_plus(self, mock_get_manager, valid_pattern):
        """Test sending to Maschine+."""
        mock_manager = MagicMock()
        mock_manager.send_pattern.return_value = {
            "status": "sent",
            "device": 0,
            "timestamp": 1703001234.567,
            "message_count": 128
        }
        mock_get_manager.return_value = mock_manager

        payload = {
            "pattern": valid_pattern,
            "expansion_id": "complete-14-bundle",
            "device": "maschine_plus",
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        assert response.status_code == 200
        data = response.json()
        assert data["device"] == "maschine_plus"

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_device_not_found(self, mock_get_manager, valid_pattern):
        """Test sending when device not found."""
        from app.services.midi_device_manager import DeviceNotFound

        mock_manager = MagicMock()
        mock_manager.send_pattern.side_effect = DeviceNotFound("No MIDI device found")
        mock_get_manager.return_value = mock_manager

        payload = {
            "pattern": valid_pattern,
            "expansion_id": "complete-14-bundle",
            "device": "maschine_mk3",
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        assert response.status_code == 404

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_midi_error(self, mock_get_manager, valid_pattern):
        """Test MIDI send error."""
        from app.services.midi_device_manager import MIDISendError

        mock_manager = MagicMock()
        mock_manager.send_pattern.side_effect = MIDISendError("MIDI port closed")
        mock_get_manager.return_value = mock_manager

        payload = {
            "pattern": valid_pattern,
            "expansion_id": "complete-14-bundle",
            "device": "maschine_mk3",
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        assert response.status_code == 503

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_validation_missing_pattern(self, mock_get_manager):
        """Test validation for missing pattern."""
        mock_manager = MagicMock()
        mock_get_manager.return_value = mock_manager

        payload = {
            "expansion_id": "complete-14-bundle",
            "device": "maschine_mk3",
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        assert response.status_code == 422

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_validation_missing_expansion_id(self, mock_get_manager, valid_pattern):
        """Test validation for missing expansion_id."""
        mock_manager = MagicMock()
        mock_get_manager.return_value = mock_manager

        payload = {
            "pattern": valid_pattern,
            "device": "maschine_mk3",
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        assert response.status_code == 422

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_validation_missing_device(self, mock_get_manager, valid_pattern):
        """Test validation for missing device."""
        mock_manager = MagicMock()
        mock_get_manager.return_value = mock_manager

        payload = {
            "pattern": valid_pattern,
            "expansion_id": "complete-14-bundle",
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        assert response.status_code == 422

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_response_fields(self, mock_get_manager, valid_pattern):
        """Test that response has all required fields."""
        mock_manager = MagicMock()
        mock_manager.send_pattern.return_value = {
            "status": "sent",
            "device": 0,
            "timestamp": 1703001234.567,
            "message_count": 256
        }
        mock_get_manager.return_value = mock_manager

        payload = {
            "pattern": valid_pattern,
            "expansion_id": "test-exp",
            "device": "maschine_mk3",
            "pattern_id": "pat_xyz"
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        data = response.json()
        assert "status" in data
        assert "device" in data
        assert "timestamp" in data
        assert "message_count" in data

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_different_styles(self, mock_get_manager, valid_pattern):
        """Test sending patterns of different styles."""
        styles = ["techno", "house", "tech_house", "minimal", "dnb"]

        mock_manager = MagicMock()
        mock_manager.send_pattern.return_value = {
            "status": "sent",
            "device": 0,
            "timestamp": 1703001234.567,
            "message_count": 128
        }
        mock_get_manager.return_value = mock_manager

        for style in styles:
            pattern = valid_pattern.copy()
            pattern["style"] = style

            payload = {
                "pattern": pattern,
                "expansion_id": "test",
                "device": "maschine_mk3",
            }

            response = client.post("/api/v1/patterns/send", json=payload)

            assert response.status_code == 200
            data = response.json()
            assert data["status"] == "sent"

    @patch('app.api.v1.maschine.patterns.get_midi_manager')
    def test_send_pattern_with_custom_seed(self, mock_get_manager, valid_pattern):
        """Test sending pattern generated with custom seed."""
        mock_manager = MagicMock()
        mock_manager.send_pattern.return_value = {
            "status": "sent",
            "device": 0,
            "timestamp": 1703001234.567,
            "message_count": 128
        }
        mock_get_manager.return_value = mock_manager

        payload = {
            "pattern": valid_pattern,
            "expansion_id": "complete-14-bundle",
            "device": "maschine_mk3",
        }

        response = client.post("/api/v1/patterns/send", json=payload)

        assert response.status_code == 200
        # Verify MIDI manager was called with the pattern data
        mock_manager.send_pattern.assert_called_once()


class TestPatternSaveLoad:
    """Tests for pattern save/load endpoints."""

    @pytest.fixture
    def valid_save_pattern(self):
        """Generate a valid pattern for saving."""
        return {
            "style": "minimal",
            "tempo": 120,
            "seed": 0,
            "instruments": ["kick", "snare", "clap", "tom", "perc", "closed_hat", "open_hat", "bass"],
            "grid": [
                [100, 0, 80, 0, 100, 0, 100, 0, 100, 0, 100, 0, 100, 0, 100, 0],
                [0, 0, 100, 0, 0, 0, 100, 0, 0, 0, 100, 0, 0, 0, 100, 0],
                [0, 50, 0, 50, 0, 50, 0, 50, 0, 50, 0, 50, 0, 50, 0, 50],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            ],
        }

    def test_save_pattern_success(self, valid_save_pattern):
        """Test successful pattern save."""
        response = client.post("/api/v1/patterns/save", json=valid_save_pattern)

        assert response.status_code == 200
        assert response.headers["content-type"] == "audio/midi"
        assert len(response.content) > 0
        # MIDI files start with 'MThd'
        assert response.content[:4] == b'MThd'

    def test_save_pattern_filename_header(self, valid_save_pattern):
        """Test save response includes filename."""
        response = client.post("/api/v1/patterns/save", json=valid_save_pattern)

        assert response.status_code == 200
        assert "Content-Disposition" in response.headers
        assert "attachment" in response.headers["Content-Disposition"]

    def test_save_pattern_invalid_pattern(self):
        """Test save rejects invalid pattern."""
        invalid_pattern = {"style": "minimal"}  # Missing required fields

        response = client.post("/api/v1/patterns/save", json=invalid_pattern)

        assert response.status_code == 400 or response.status_code == 422

    def test_load_pattern_success(self, valid_save_pattern):
        """Test successful pattern load."""
        # First save a pattern
        save_response = client.post("/api/v1/patterns/save", json=valid_save_pattern)
        assert save_response.status_code == 200
        midi_bytes = save_response.content

        # Then load it
        load_response = client.post(
            "/api/v1/patterns/load",
            files={"file": ("test.mid", midi_bytes, "audio/midi")}
        )

        assert load_response.status_code == 200
        loaded = load_response.json()

        # Verify loaded pattern structure
        assert "grid" in loaded
        assert "tempo" in loaded
        assert "style" in loaded
        assert loaded["tempo"] == 120

    def test_load_pattern_grid_structure(self, valid_save_pattern):
        """Test loaded pattern has correct grid structure."""
        save_response = client.post("/api/v1/patterns/save", json=valid_save_pattern)
        midi_bytes = save_response.content

        load_response = client.post(
            "/api/v1/patterns/load",
            files={"file": ("test.mid", midi_bytes, "audio/midi")}
        )

        loaded = load_response.json()
        assert len(loaded["grid"]) == 8  # 8 instruments
        assert len(loaded["grid"][0]) == 16  # 16 steps

    def test_load_pattern_no_file(self):
        """Test load rejects missing file."""
        response = client.post("/api/v1/patterns/load", files={})

        assert response.status_code == 422

    def test_load_pattern_empty_file(self):
        """Test load rejects empty file."""
        response = client.post(
            "/api/v1/patterns/load",
            files={"file": ("empty.mid", b"", "audio/midi")}
        )

        assert response.status_code == 400

    def test_save_load_roundtrip(self, valid_save_pattern):
        """Test pattern survives save/load roundtrip."""
        # Save
        save_response = client.post("/api/v1/patterns/save", json=valid_save_pattern)
        midi_bytes = save_response.content

        # Load
        load_response = client.post(
            "/api/v1/patterns/load",
            files={"file": ("test.mid", midi_bytes, "audio/midi")}
        )
        loaded = load_response.json()

        # Verify key properties preserved
        assert loaded["tempo"] == valid_save_pattern["tempo"]
        assert len(loaded["grid"]) == len(valid_save_pattern["grid"])
