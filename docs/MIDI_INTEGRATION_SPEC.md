# MIDI Integration Specification - Phase 4

**Status:** Design (not yet implemented)  
**Priority:** Critical - enables hardware control  
**Reference:** Native Instruments Maschine MIDI Protocol v2.0

---

## Best Practices Applied

### 1. **Device Management**
```python
# DO: Handle device hotplug detection
class MIDIManager:
    def __init__(self):
        self.midiout = rtmidi.MidiOut()
        self.cache = {}
        self.refresh_interval = 5.0  # Seconds
        self._last_refresh = 0
    
    def get_available_devices(self, force_refresh=False):
        """
        Get MIDI devices with caching & hotplug detection.
        
        Best Practice: Don't hammer rtmidi.get_ports() every request.
        Cache with TTL and only refresh on demand or timer.
        """
        now = time.time()
        if force_refresh or (now - self._last_refresh > self.refresh_interval):
            ports = self.midiout.get_ports()
            self.cache = {
                'ports': ports,
                'timestamp': now,
                'maschine_devices': self._filter_maschine(ports)
            }
            self._last_refresh = now
        return self.cache

    def _filter_maschine(self, ports):
        """Filter for Native Instruments devices only."""
        return [
            {'id': i, 'name': port, 'vendor': 'NI'}
            for i, port in enumerate(ports)
            if 'Maschine' in port or 'Native Instruments' in port
        ]
```

### 2. **Error Handling & Recovery**
```python
# DO: Wrap MIDI operations with try/except
class MIDIException(Exception):
    """Base class for MIDI errors."""
    pass

class DeviceNotFound(MIDIException):
    """Device disconnected or invalid."""
    pass

class MIDISendError(MIDIException):
    """Failed to send message."""
    pass

async def send_pattern_safe(device_id: int, pattern: Pattern):
    """
    Send pattern with comprehensive error handling.
    
    Best Practices:
    - Validate device before send
    - Use timeout to prevent hanging
    - Log errors for debugging
    - Return detailed status to user
    """
    try:
        # 1. Validate device exists
        devices = self.get_available_devices()
        if device_id >= len(devices):
            raise DeviceNotFound(f"Device {device_id} not found")
        
        # 2. Open device (may fail if disconnected)
        try:
            self.midiout.open_port(device_id)
        except Exception as e:
            raise DeviceNotFound(f"Cannot open device: {e}")
        
        # 3. Send with timeout
        try:
            await asyncio.wait_for(
                self._send_pattern_messages(pattern),
                timeout=5.0
            )
        except asyncio.TimeoutError:
            raise MIDISendError("MIDI send timeout - device may be hung")
        finally:
            self.midiout.close_port()
            
        return {"status": "sent", "device": device_id}
        
    except (DeviceNotFound, MIDISendError) as e:
        logger.error(f"MIDI error: {e}")
        return {"status": "error", "message": str(e), "code": e.__class__.__name__}
```

### 3. **Proper MIDI Message Format**

```python
# DO: Use correct MIDI messages for Maschine
class MaschineProtocol:
    """
    Native Instruments Maschine uses standard MIDI:
    - Note On:  0x90 | channel | note | velocity
    - Note Off: 0x80 | channel | note | 0x40 (release velocity)
    - Timing: Respect MIDI clock when synced to DAW
    
    Reference: NI Maschine MIDI Protocol v2.0
    - Pad mapping: Row-major (kick=pad 0, snare=pad 1, etc.)
    - Velocity: 1-127 (0 = note off)
    - Timing: 16-step grid = 1 beat per step (quarter note)
    """
    
    CHANNEL = 1  # Maschine drum track
    NOTE_ON = 0x90
    NOTE_OFF = 0x80
    
    # Pad layout: 8 pads per row, 2 rows = 16 pads
    # Pattern rows map to pads directly
    @staticmethod
    def pattern_to_midi(pattern: Pattern, bpm: int = 120) -> List[tuple]:
        """
        Convert pattern grid to MIDI messages.
        
        Returns: [(message, delay_ms), ...]
        """
        messages = []
        step_duration_ms = (60000 / bpm) / 4  # Quarter note
        
        for step in range(16):
            for instrument in range(8):
                velocity = pattern.grid[instrument][step]
                if velocity > 0:
                    # Note on
                    note = instrument * 2 + (step % 2)
                    msg = (MaschineProtocol.NOTE_ON, note, velocity)
                    messages.append((msg, int(step_duration_ms)))
                    
                    # Note off (after hold time)
                    msg_off = (MaschineProtocol.NOTE_OFF, note, 0x40)
                    messages.append((msg_off, int(step_duration_ms * 0.75)))
        
        return messages
```

### 4. **Frontend - User Feedback**

```typescript
// DO: Show real-time connection status and feedback
export function HardwareBridge() {
  const [status, setStatus] = useState<'disconnected' | 'searching' | 'connected' | 'error'>('disconnected');
  const [devices, setDevices] = useState<MIDIDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useLocalStorage<MIDIDevice | null>('midi-device', null);
  
  useEffect(() => {
    // Poll for devices (not too aggressive)
    const interval = setInterval(async () => {
      try {
        const devices = await api.getMIDIDevices();
        setDevices(devices);
        
        // Auto-connect if only one Maschine found
        if (devices.length === 1 && !selectedDevice) {
          setSelectedDevice(devices[0]);
          setStatus('connected');
        }
      } catch (err) {
        setStatus('error');
      }
    }, 5000); // Check every 5 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="hardware-bridge">
      <StatusIndicator status={status} />
      {status === 'error' && (
        <div className="error">
          <p>❌ MIDI Error</p>
          <p>Tried to connect but failed. Check:</p>
          <ul>
            <li>Maschine is powered on</li>
            <li>USB cable is connected</li>
            <li>Maschine appears in System Preferences → Sound</li>
            <li>No other app is using MIDI</li>
          </ul>
        </div>
      )}
      {status === 'connected' && selectedDevice && (
        <button onClick={handleSendPattern}>
          🎛️ Send to {selectedDevice.name}
        </button>
      )}
    </div>
  );
}
```

### 5. **Testing Strategy**

```python
# DO: Test MIDI without real hardware
import pytest
from unittest.mock import Mock, patch

@pytest.fixture
def mock_midi_manager():
    with patch('app.services.midi.rtmidi.MidiOut') as mock:
        manager = MIDIManager()
        manager.midiout = mock.return_value
        return manager

def test_midi_device_hotplug(mock_midi_manager):
    """Device list should update when hardware changes."""
    # Initial: 1 device
    mock_midi_manager.midiout.get_ports.return_value = ['Maschine MIDI Out']
    devices = mock_midi_manager.get_available_devices()
    assert len(devices) == 1
    
    # After hotplug: 2 devices
    mock_midi_manager.midiout.get_ports.return_value = [
        'Maschine MIDI Out',
        'Maschine+ MIDI Out'
    ]
    devices = mock_midi_manager.get_available_devices(force_refresh=True)
    assert len(devices) == 2

def test_midi_send_error_handling(mock_midi_manager):
    """Should gracefully handle device disconnects."""
    mock_midi_manager.midiout.open_port.side_effect = Exception("Device not found")
    
    with pytest.raises(DeviceNotFound):
        mock_midi_manager.send_pattern_safe(0, test_pattern)

def test_pattern_to_midi_format():
    """MIDI messages should follow Maschine protocol."""
    pattern = Pattern(
        style='techno',
        tempo=120,
        seed=42,
        grid=[[70, 0, 0, 0] * 4 for _ in range(8)]
    )
    
    messages = MaschineProtocol.pattern_to_midi(pattern)
    
    # Verify message format
    for msg in messages:
        assert msg[0][0] in (0x90, 0x80)  # Note on/off
        assert 0 <= msg[0][1] < 128  # Note number
        assert 0 <= msg[0][2] <= 127  # Velocity
        assert msg[1] > 0  # Delay > 0
```

---

## API Design (Phase 4)

```python
@router.get("/api/v1/hardware/devices")
def list_devices():
    """
    GET /api/v1/hardware/devices
    
    Response: 200 OK
    {
        "devices": [
            {
                "id": 0,
                "name": "Maschine MIDI Out",
                "vendor": "Native Instruments",
                "connected": true,
                "type": "maschine"
            }
        ],
        "last_refresh": 1703001000.123
    }
    """

@router.post("/api/v1/hardware/send")
async def send_pattern(request: SendPatternRequest):
    """
    POST /api/v1/hardware/send
    
    Request:
    {
        "device_id": 0,
        "pattern_id": "techno-seed-42",
        "pattern": { grid: [...], style: "techno", tempo: 128 }
    }
    
    Response: 200 OK
    {
        "status": "sent",
        "device": 0,
        "timestamp": 1703001234.567,
        "message_count": 128
    }
    
    Response: 400 Bad Request
    {
        "status": "error",
        "code": "DEVICE_NOT_FOUND",
        "message": "Device 0 not connected"
    }
    """
```

---

## Implementation Phases

### Phase 4a: Backend MIDI (Week 1)
- [ ] Install `python-rtmidi` + `python-mido`
- [ ] Implement MIDIManager with caching
- [ ] Add error handling (DeviceNotFound, MIDISendError)
- [ ] Implement MaschineProtocol message formatting
- [ ] Add 10+ unit tests (mocked hardware)
- [ ] Add integration tests (requires real hardware or VirtualMIDI)

### Phase 4b: Frontend Hardware UI (Week 2)
- [ ] HardwareBridge component
- [ ] Status indicator + device selector
- [ ] "Send to Maschine" button on Generator
- [ ] Real-time device polling
- [ ] Error messages with troubleshooting

### Phase 4c: Testing + Polish (Week 3)
- [ ] E2E test with real Maschine (manual)
- [ ] Stress test: rapid device connect/disconnect
- [ ] User documentation + troubleshooting guide
- [ ] Performance: message send latency < 50ms

---

## References

- **NI Maschine MIDI Protocol**: https://www.native-instruments.com/en/products/maschine/
- **python-rtmidi**: https://pypi.org/project/python-rtmidi/
- **MIDI 1.0 Spec**: https://www.midi.org/specifications
- **RFC 7231 (HTTP semantics)**: For API design

---

## Security Considerations

- ❌ Do NOT allow arbitrary MIDI message injection (input validation required)
- ❌ Do NOT expose device enumeration to untrusted code
- ✅ Validate pattern shape (8×16, velocities 0-127)
- ✅ Rate limit device refresh (5-10 second minimum TTL)
- ✅ Log all MIDI sends for debugging (not for telemetry)
