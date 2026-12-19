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
