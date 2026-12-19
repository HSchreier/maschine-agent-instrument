import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


@pytest.fixture
def mock_midi_devices():
    """Mock MIDI device list with Maschine devices."""
    return {
        'devices': [
            {
                'id': 0,
                'name': 'Maschine MK3 MIDI Out',
                'vendor': 'Native Instruments',
                'connected': True,
                'type': 'maschine'
            },
            {
                'id': 1,
                'name': 'Maschine+ MIDI Out',
                'vendor': 'Native Instruments',
                'connected': True,
                'type': 'maschine'
            }
        ],
        'timestamp': 1703001000.123,
        'maschine_devices': [0, 1]
    }


class TestHardwareAPI:
    """Tests for hardware MIDI device detection endpoints."""

    @patch('app.api.v1.hardware.get_midi_manager')
    def test_list_devices_success(self, mock_get_manager, mock_midi_devices):
        """Test listing available MIDI devices."""
        mock_manager = MagicMock()
        mock_manager.get_available_devices.return_value = mock_midi_devices
        mock_get_manager.return_value = mock_manager

        response = client.get("/api/v1/hardware/devices")

        assert response.status_code == 200
        data = response.json()
        assert len(data['devices']) == 2
        assert data['devices'][0]['name'] == 'Maschine MK3 MIDI Out'
        assert data['devices'][1]['name'] == 'Maschine+ MIDI Out'
        assert data['last_refresh'] == 1703001000.123

    @patch('app.api.v1.hardware.get_midi_manager')
    def test_list_devices_empty(self, mock_get_manager):
        """Test listing devices when none are connected."""
        mock_manager = MagicMock()
        mock_manager.get_available_devices.return_value = {
            'devices': [],
            'timestamp': 1703001000.123,
            'maschine_devices': []
        }
        mock_get_manager.return_value = mock_manager

        response = client.get("/api/v1/hardware/devices")

        assert response.status_code == 200
        data = response.json()
        assert len(data['devices']) == 0
        assert isinstance(data['last_refresh'], float)

    @patch('app.api.v1.hardware.get_midi_manager')
    def test_list_devices_error(self, mock_get_manager):
        """Test error handling when device enumeration fails."""
        mock_manager = MagicMock()
        mock_manager.get_available_devices.side_effect = RuntimeError("MIDI error")
        mock_get_manager.return_value = mock_manager

        response = client.get("/api/v1/hardware/devices")

        assert response.status_code == 500

    @patch('app.api.v1.hardware.get_midi_manager')
    def test_refresh_devices_success(self, mock_get_manager, mock_midi_devices):
        """Test force refreshing device list."""
        mock_manager = MagicMock()
        mock_manager.get_available_devices.return_value = mock_midi_devices
        mock_get_manager.return_value = mock_manager

        response = client.post("/api/v1/hardware/refresh")

        assert response.status_code == 200
        data = response.json()
        assert len(data['devices']) == 2
        # Verify force_refresh was called
        mock_manager.get_available_devices.assert_called_with(force_refresh=True)

    @patch('app.api.v1.hardware.get_midi_manager')
    def test_send_pattern_success(self, mock_get_manager):
        """Test sending a pattern to device."""
        mock_manager = MagicMock()
        mock_manager.send_pattern.return_value = {
            'status': 'sent',
            'device': 0,
            'timestamp': 1703001234.567,
            'message_count': 128
        }
        mock_get_manager.return_value = mock_manager

        payload = {
            'device_id': 0,
            'pattern': {
                'grid': [[0] * 16] * 8,
                'style': 'techno',
                'tempo': 128,
                'seed': 42,
                'instruments': ['kick', 'snare', 'clap', 'tom', 'perc', 'closed_hat', 'open_hat', 'bass']
            }
        }

        response = client.post("/api/v1/hardware/send", json=payload)

        assert response.status_code == 200
        data = response.json()
        assert data['status'] == 'sent'
        assert data['device'] == 0
        assert data['message_count'] == 128
        mock_manager.send_pattern.assert_called_once()

    @patch('app.api.v1.hardware.get_midi_manager')
    def test_send_pattern_device_not_found(self, mock_get_manager):
        """Test sending to non-existent device."""
        from app.services.midi_device_manager import DeviceNotFound

        mock_manager = MagicMock()
        mock_manager.send_pattern.side_effect = DeviceNotFound("Device 999 not found")
        mock_get_manager.return_value = mock_manager

        payload = {
            'device_id': 999,
            'pattern': {
                'grid': [[0] * 16] * 8,
                'style': 'techno',
                'tempo': 128,
                'seed': 42,
                'instruments': ['kick', 'snare', 'clap', 'tom', 'perc', 'closed_hat', 'open_hat', 'bass']
            }
        }

        response = client.post("/api/v1/hardware/send", json=payload)

        assert response.status_code == 404

    @patch('app.api.v1.hardware.get_midi_manager')
    def test_send_pattern_midi_error(self, mock_get_manager):
        """Test MIDI send error handling."""
        from app.services.midi_device_manager import MIDISendError

        mock_manager = MagicMock()
        mock_manager.send_pattern.side_effect = MIDISendError("MIDI port error")
        mock_get_manager.return_value = mock_manager

        payload = {
            'device_id': 0,
            'pattern': {
                'grid': [[0] * 16] * 8,
                'style': 'techno',
                'tempo': 128,
                'seed': 42,
                'instruments': ['kick', 'snare', 'clap', 'tom', 'perc', 'closed_hat', 'open_hat', 'bass']
            }
        }

        response = client.post("/api/v1/hardware/send", json=payload)

        assert response.status_code == 503

    @patch('app.api.v1.hardware.get_midi_manager')
    def test_send_pattern_validation(self, mock_get_manager):
        """Test request validation for send_pattern."""
        mock_manager = MagicMock()
        mock_get_manager.return_value = mock_manager

        # Missing required field 'pattern'
        payload = {'device_id': 0}

        response = client.post("/api/v1/hardware/send", json=payload)

        assert response.status_code == 422  # Validation error

    def test_device_response_model(self):
        """Test that device response includes all required fields."""
        # This just verifies the schema is correct
        from app.models.hardware import MIDIDevice

        device = MIDIDevice(
            id=0,
            name="Test Device",
            vendor="Test Vendor",
            connected=True,
            type="maschine"
        )

        assert device.id == 0
        assert device.name == "Test Device"
        assert device.vendor == "Test Vendor"
        assert device.connected is True
        assert device.type == "maschine"
