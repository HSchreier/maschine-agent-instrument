# Phase 2: Maschine+ MCP Integration Strategy

**Version:** 1.0  
**Status:** Specification (Phase 2, Post-MVP)  
**Purpose:** Bridge Maschine Desktop users to Maschine+ 2.4 capabilities

---

## Mission Statement

MAI Phase 2 brings **Maschine+ 2.4 advanced features to Maschine Desktop users** by integrating the official MCP (Model Context Protocol) server.

This is NOT about market segmentation or feature gating. This is about capability bridging:
- Desktop users get Phase 1 MVP (pattern gen + MIDI send)
- Desktop users CAN ALSO access Maschine+ features IF they have Plus 2.4 on their network
- Seamless fallback to MIDI if no Plus device available

---

## Why Phase 2 is Critical (Not Optional)

### Maschine+ OS 2.4 Released Dec 16, 2026

Native Instruments **officially open-sourced** Maschine+ control via MCP server:
- 100+ native tools available
- Official MCP documentation published
- Free feature for all Plus owners
- WiFi-based, no hardware required

### Opportunity

If we DON'T integrate MCP in Phase 2, we:
- Miss official NI integration point
- Leave Plus users without AI-powered pattern generation
- Appear fragmented (Desktop ≠ Plus experience)
- Waste the bridge opportunity

If we DO integrate MCP, we:
- Provide unified experience for ALL Maschine users
- Deliver Plus capabilities to Desktop users when Plus is available
- Align with NI's official opening to AI agents
- Future-proof as more Plus features ship

---

## Architecture: Phase 1 + Phase 2

### Phase 1 (MVP - Current)

```
MAI App
  ├─ Pattern Generation (backend)
  ├─ UI (React)
  └─ MIDI Sender
       └─ Sends to: Maschine Desktop OR Maschine+ MIDI input

Result: Works with BOTH device types (via standard MIDI)
```

### Phase 2 (Add MCP Bridge)

```
MAI App
  ├─ Pattern Generation (backend) [SAME]
  ├─ UI (React) [SAME]
  ├─ Hardware Detector
  │   ├─ Check for Maschine+ 2.4 on network
  │   └─ Fall back to MIDI if not found
  ├─ MCP Client (NEW)
  │   ├─ Connect to Maschine+ at http://maschine-plus.local:3019/mcp
  │   └─ Send via official MCP protocol
  └─ MIDI Sender [UNCHANGED]

Result: 
  - If Maschine+ 2.4 available → Use MCP (richer features)
  - Else → Use MIDI (universal fallback)
```

---

## Phase 2 Capabilities (MCP-Based)

### What Desktop Users Get When Plus is Available

| Capability | MIDI MVP | MCP Phase 2 | Benefit |
|------------|----------|-----------|---------|
| Send drums | ✅ Notes only | ✅ Full clip | Real-time pattern loading |
| Mixer control | ❌ | ✅ Automate 8 channels | Volume/pan/mute patterns |
| Sampler | ❌ | ✅ Load samples directly | Full workflow integration |
| Project creation | ❌ Manual | ✅ Automatic | Standalone pattern → song |
| Export audio | ❌ | ✅ Render to WAV/MP3 | Instant playback |
| Multi-pattern | ✅ One at a time | ✅ Create variations | Faster experimentation |
| Screenshot | ❌ | ✅ Capture Plus display | Visual feedback |

### MCP Protocol Integration

```python
# Phase 2: Check for Maschine+ and use MCP if available

async def send_pattern(pattern: Pattern, device_type: str):
    # 1. Try MCP first (if Maschine+ available)
    try:
        mcp_client = MCPClient()
        mcp_client.connect("http://maschine-plus.local:3019/mcp")
        result = await mcp_client.create_pattern(pattern)
        return result  # MCP success
    except MCPConnectionError:
        pass  # Fall through to MIDI
    
    # 2. Fall back to MIDI (always available)
    midi_sender = MIDISender()
    result = midi_sender.send_pattern(pattern)
    return result  # MIDI fallback
```

---

## User Experience: Phase 1 vs. Phase 2

### Phase 1 (MVP)
```
User: "Generate a techno pattern"
App: Generates pattern
User: "Send to Maschine"
App: Sends via MIDI
Result: Pattern appears in Maschine Desktop as MIDI notes
```

### Phase 2 (With Plus 2.4)
```
User: "Generate a techno pattern"
App: Generates pattern
User: "Send to Maschine"
App: Detects Maschine+ on network
App: "Found Maschine+ 2.4! Creating project..."
Result: Maschine+ shows full pattern with mixer controls, ready to play
```

**Seamless upgrade path.** Same app, better experience when Plus is available.

---

## Implementation Roadmap: Phase 2

### Phase 2a: MCP Client Library

**Deliverable:** Python MCP client for FastAPI backend

```python
# backend/app/services/mcp_client.py

class MCPClient:
    """Maschine+ MCP protocol client"""
    
    async def connect(self, endpoint: str):
        """Connect to Maschine+ MCP server"""
    
    async def create_pattern(self, pattern: Pattern):
        """Create pattern/clip on Maschine+"""
    
    async def set_mixer(self, channel: int, volume: float, pan: float):
        """Control mixer via MCP"""
    
    async def load_sampler(self, sample_path: str):
        """Load sample into Maschine+ sampler"""
    
    async def save_project(self, name: str):
        """Save project to Maschine+"""
```

### Phase 2b: Hardware Auto-Detection

**Deliverable:** Network scanning for Maschine+ devices

```python
# backend/app/services/hardware_detector.py

class HardwareDetector:
    """Detect available Maschine devices on local network"""
    
    async def scan_network(self) -> List[HardwareDevice]:
        """
        Scan 192.168.x.x/24 for:
        - mDNS: maschine-plus.local
        - Fallback: IP range scan on port 3019 (MCP)
        """
    
    async def get_device_capabilities(self, device: HardwareDevice):
        """Query device for capabilities (MCP vs MIDI only)"""
```

### Phase 2c: Auto-Connect Logic

**Deliverable:** Smart device selection in UI

```typescript
// frontend: Auto-detect and suggest best device

useEffect(() => {
  const devices = await detectHardwareDevices();
  
  if (devices.has_mcp) {
    // Auto-select Maschine+ 2.4
    setSelectedDevice(devices.mcp[0]);
    setTransport('mcp');
  } else if (devices.has_midi) {
    // Fall back to MIDI
    setSelectedDevice(devices.midi[0]);
    setTransport('midi');
  }
}, []);
```

### Phase 2d: Backend MCP Endpoints

**Deliverable:** New FastAPI endpoints for MCP operations

```python
@router.post("/api/v1/hardware/mcp/connect")
async def mcp_connect(endpoint: str):
    """Test connection to Maschine+ MCP server"""

@router.post("/api/v1/hardware/mcp/send")
async def mcp_send_pattern(pattern: Pattern):
    """Send pattern via MCP (replaces MIDI)"""

@router.post("/api/v1/hardware/mcp/mixer")
async def mcp_set_mixer(channel: int, volume: float, pan: float):
    """Control Maschine+ mixer via MCP"""
```

### Phase 2e: Testing Strategy

**Deliverable:** Comprehensive MCP tests

```python
# backend/tests/test_mcp_integration.py

@pytest.fixture
def mock_mcp_server():
    """Mock Maschine+ MCP server for testing"""

def test_mcp_connect():
    """Should connect to Maschine+ MCP endpoint"""

def test_mcp_pattern_send():
    """Should send pattern via MCP protocol"""

def test_mcp_fallback_to_midi():
    """Should fall back to MIDI if MCP unavailable"""

def test_mcp_mixer_control():
    """Should control mixer via MCP"""
```

---

## Success Criteria: Phase 2

### Functional
- [ ] MCP client connects to Maschine+ 2.4+
- [ ] Pattern creation works via MCP
- [ ] Mixer control works via MCP
- [ ] Fallback to MIDI works seamlessly
- [ ] Auto-detection finds Plus devices on network
- [ ] All 100+ MCP tools tested

### Quality
- [ ] 15+ MCP integration tests
- [ ] E2E test with real Maschine+ 2.4
- [ ] Error handling for network issues
- [ ] Performance < 100ms per MCP call
- [ ] No network errors break the app

### Documentation
- [ ] MCP integration guide
- [ ] Network troubleshooting guide
- [ ] Developer guide for adding new MCP tools
- [ ] Architecture decision record

---

## Timeline & Dependencies

| Phase | Deliverable | Timeline | Blocker |
|-------|-------------|----------|---------|
| **1 (Current)** | MIDI MVP | ✅ Complete | None |
| **2a** | MCP client | Q2 2027 (Apr) | Phase 1 complete |
| **2b** | Auto-detect | Q2 2027 (May) | 2a complete |
| **2c** | Auto-connect UI | Q2 2027 (May) | 2b complete |
| **2d** | MCP endpoints | Q2 2027 (May) | 2a complete |
| **2e** | Testing | Q2 2027 (Jun) | 2d complete |

**Phase 2 completion target:** June 2027

---

## Why This Matters

### For Desktop Users
"I can get Maschine+ features without buying Plus hardware."

### For Plus Users
"I get official AI integration right out of the box."

### For NI
"Our new MCP server gets used by community tools, validating the investment."

### For MAI
"We're not creating fragments. We're bridging ecosystems."

---

## References

- [Maschine+ OS 2.4 Release Notes](https://community.native-instruments.com/discussion/52487)
- [Maschine+ Lab MCP Documentation](https://docs.native-instruments.com/online-guides/maschine-plus-manual/en/maschine-plus-lab)
- [Model Context Protocol Spec](https://modelcontextprotocol.io)
- [Phase 4 MIDI Specification](./MIDI_INTEGRATION_SPEC.md)
