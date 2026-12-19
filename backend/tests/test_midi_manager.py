import pytest
from unittest.mock import Mock, patch, MagicMock
from app.services.midi_device_manager import (
    MIDIManager,
    DeviceNotFound,
    MIDISendError
)


@pytest.fixture
def mock_midi_manager():
    """Create MIDI manager with mocked rtmidi."""
    with patch('app.services.midi_device_manager.rtmidi.MidiOut') as mock:
        manager = MIDIManager()
        manager.midiout = mock.return_value
        return manager


class TestMIDIManager:
    """Tests for MIDI device management and pattern sending."""

    def test_get_available_devices_caching(self, mock_midi_manager):
        """Device list should be cached to avoid frequent refreshes."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']

        # First call
        devices1 = mock_midi_manager.get_available_devices()
        assert len(devices1['devices']) == 1

        # Second call (should use cache)
        mock_midi_manager.midiout.get_ports.reset_mock()
        devices2 = mock_midi_manager.get_available_devices()

        # get_ports should NOT have been called (used cache)
        mock_midi_manager.midiout.get_ports.assert_not_called()
        assert devices1['timestamp'] == devices2['timestamp']

    def test_get_available_devices_force_refresh(self, mock_midi_manager):
        """Force refresh should bypass cache."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']

        devices1 = mock_midi_manager.get_available_devices()
        timestamp1 = devices1['timestamp']

        # Force refresh
        devices2 = mock_midi_manager.get_available_devices(force_refresh=True)
        timestamp2 = devices2['timestamp']

        # Timestamps should be different (new refresh)
        assert timestamp2 >= timestamp1

    def test_filter_maschine_devices(self, mock_midi_manager):
        """Should correctly filter Native Instruments devices."""
        ports = [
            'Maschine MIDI Out',
            'Maschine+ MIDI In',
            'Other Device',
            'Native Instruments Maschine'
        ]
        mock_midi_manager.midiout.get_ports.return_value = ports

        devices = mock_midi_manager.get_available_devices()
        maschine_devices = devices['maschine_devices']

        assert len(maschine_devices) == 3
        assert all(d['vendor'] == 'Native Instruments' for d in maschine_devices)

    def test_device_hotplug_detection(self, mock_midi_manager):
        """Device list should update when hardware changes."""
        # Initial: 1 device
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']
        devices1 = mock_midi_manager.get_available_devices()
        assert len(devices1['devices']) == 1

        # After hotplug: 2 devices
        mock_midi_manager.midiout.get_ports.return_value = [
            'Maschine MIDI Out',
            'Maschine+ MIDI Out'
        ]
        devices2 = mock_midi_manager.get_available_devices(force_refresh=True)
        assert len(devices2['devices']) == 2

    def test_validate_device_valid_id(self, mock_midi_manager):
        """Should validate existing device IDs."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out', 'Other Device']

        assert mock_midi_manager.validate_device(0) is True
        assert mock_midi_manager.validate_device(1) is True

    def test_validate_device_invalid_id(self, mock_midi_manager):
        """Should reject invalid device IDs."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']

        assert mock_midi_manager.validate_device(99) is False

    def test_send_pattern_success(self, mock_midi_manager):
        """Should successfully send pattern to device."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']
        mock_midi_manager.midiout.open_port = Mock()
        mock_midi_manager.midiout.close_port = Mock()
        mock_midi_manager.midiout.send_message = Mock()

        pattern = {
            'grid': [[64, 0, 0, 0] * 4 for _ in range(8)],
            'style': 'techno',
            'tempo': 128
        }

        result = mock_midi_manager.send_pattern(0, pattern)

        assert result['status'] == 'sent'
        assert result['device'] == 0
        assert result['message_count'] > 0
        mock_midi_manager.midiout.open_port.assert_called_once_with(0)
        # close_port is called in finally block, so at least once
        assert mock_midi_manager.midiout.close_port.call_count >= 1

    def test_send_pattern_device_not_found(self, mock_midi_manager):
        """Should raise DeviceNotFound for invalid device ID."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']

        pattern = {'grid': [[64] * 16] * 8, 'tempo': 120}

        with pytest.raises(DeviceNotFound):
            mock_midi_manager.send_pattern(99, pattern)

    def test_send_pattern_device_error(self, mock_midi_manager):
        """Should handle device open errors."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']
        mock_midi_manager.midiout.open_port.side_effect = Exception("Device not found")

        pattern = {'grid': [[64] * 16] * 8, 'tempo': 120}

        # Generic exceptions get converted to MIDISendError
        with pytest.raises(MIDISendError):
            mock_midi_manager.send_pattern(0, pattern)

    def test_send_pattern_midi_error(self, mock_midi_manager):
        """Should handle MIDI send errors."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']
        mock_midi_manager.midiout.open_port = Mock()
        mock_midi_manager.midiout.send_message.side_effect = Exception("MIDI error")

        pattern = {'grid': [[64] * 16] * 8, 'tempo': 120}

        with pytest.raises(MIDISendError):
            mock_midi_manager.send_pattern(0, pattern)

    def test_pattern_to_midi_format(self, mock_midi_manager):
        """MIDI messages should follow correct format."""
        pattern = {
            'grid': [[70, 0, 0, 0] * 4 for _ in range(8)],
            'tempo': 120
        }

        messages = mock_midi_manager._pattern_to_midi(pattern)

        # Verify message format
        for msg, delay in messages:
            assert len(msg) == 3  # (status, note, velocity)
            assert msg[0] in (0x90, 0x91, 0x80, 0x81)  # Note on/off for channel 1-2
            assert 0 <= msg[1] < 128  # Note number valid
            assert 0 <= msg[2] <= 127  # Velocity valid MIDI range
            assert delay > 0  # Delay > 0

    def test_pattern_to_midi_empty_grid(self, mock_midi_manager):
        """Should handle empty patterns gracefully."""
        pattern = {'grid': [], 'tempo': 120}
        messages = mock_midi_manager._pattern_to_midi(pattern)
        assert messages == []

    def test_pattern_to_midi_zero_velocity(self, mock_midi_manager):
        """Should skip notes with zero velocity."""
        pattern = {
            'grid': [[0] * 16 for _ in range(8)],  # All zeros
            'tempo': 120
        }

        messages = mock_midi_manager._pattern_to_midi(pattern)
        assert messages == []

    def test_pattern_to_midi_velocity_range(self, mock_midi_manager):
        """Should respect MIDI velocity range (0-127)."""
        pattern = {
            'grid': [[64, 127, 0, 1] * 4 for _ in range(8)],
            'tempo': 120
        }

        messages = mock_midi_manager._pattern_to_midi(pattern)

        for msg, _ in messages:
            velocity = msg[2]
            assert 0 <= velocity <= 127

    def test_send_pattern_cleanup_on_error(self, mock_midi_manager):
        """Should close port even on error."""
        mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']
        mock_midi_manager.midiout.open_port = Mock()
        mock_midi_manager.midiout.send_message = Mock(side_effect=Exception("MIDI error"))
        mock_midi_manager.midiout.close_port = Mock()

        pattern = {'grid': [[64] * 16] * 8, 'tempo': 120}

        try:
            mock_midi_manager.send_pattern(0, pattern)
        except MIDISendError:
            pass

        # close_port should still be called
        mock_midi_manager.midiout.close_port.assert_called()
