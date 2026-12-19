"""
Tests for HardwareMonitor service
"""

import pytest
from unittest.mock import Mock, patch, MagicMock
from app.services.hardware_monitor import HardwareMonitor, DeviceInfo


@pytest.fixture
def mock_midi_manager():
    """Create mock MIDI device manager"""
    manager = Mock()
    manager.get_available_devices.return_value = {
        'devices': [
            {'id': 0, 'name': 'Maschine MIDI Out', 'connected': True}
        ],
        'timestamp': 123456.0
    }
    return manager


@pytest.fixture
def hardware_monitor(mock_midi_manager):
    """Create HardwareMonitor instance with mock"""
    return HardwareMonitor(mock_midi_manager)


class TestHardwareMonitor:
    """Test HardwareMonitor service"""

    def test_initialization(self, hardware_monitor):
        """Test monitor initializes correctly"""
        assert hardware_monitor.devices == {}
        assert hardware_monitor.last_poll == 0.0

    def test_poll_devices_detects_maschine(self, hardware_monitor, mock_midi_manager):
        """Test polling detects Maschine device"""
        devices = hardware_monitor.poll_devices()

        assert len(devices) == 1
        assert devices[0].name == 'Maschine MIDI Out'
        assert devices[0].connected is True

    def test_is_maschine_connected_true(self, hardware_monitor, mock_midi_manager):
        """Test connection check returns true when connected"""
        hardware_monitor.poll_devices()
        assert hardware_monitor.is_maschine_connected() is True

    def test_is_maschine_connected_false_no_devices(self, hardware_monitor, mock_midi_manager):
        """Test connection check returns false when no devices"""
        mock_midi_manager.get_available_devices.return_value = {
            'devices': [],
            'timestamp': 123456.0
        }
        hardware_monitor.poll_devices()
        assert hardware_monitor.is_maschine_connected() is False

    def test_get_status_connected(self, hardware_monitor, mock_midi_manager):
        """Test status returns 'connected' when device found"""
        hardware_monitor.poll_devices()
        status = hardware_monitor.get_status()

        assert status['status'] == 'connected'
        assert status['connected'] is True
        assert status['device_count'] == 1
        assert 'Maschine' in status['message']

    def test_get_status_not_found(self, hardware_monitor, mock_midi_manager):
        """Test status returns 'not_found' when no devices"""
        mock_midi_manager.get_available_devices.return_value = {
            'devices': [],
            'timestamp': 123456.0
        }
        hardware_monitor.poll_devices()
        status = hardware_monitor.get_status()

        assert status['status'] == 'not_found'
        assert status['connected'] is False

    def test_mark_communication(self, hardware_monitor, mock_midi_manager):
        """Test communication marking updates timestamp"""
        hardware_monitor.poll_devices()
        device = hardware_monitor.devices[0]

        assert device.last_communication is None

        hardware_monitor.mark_communication(0)
        assert device.last_communication is not None

    def test_get_maschine_devices(self, hardware_monitor, mock_midi_manager):
        """Test filtering Maschine devices"""
        mock_midi_manager.get_available_devices.return_value = {
            'devices': [
                {'id': 0, 'name': 'Maschine MIDI Out', 'connected': True},
                {'id': 1, 'name': 'Other Device', 'connected': True},
            ],
            'timestamp': 123456.0
        }

        hardware_monitor.poll_devices()
        maschine_devices = hardware_monitor.get_maschine_devices()

        assert len(maschine_devices) == 1
        assert 'Maschine' in maschine_devices[0].name
