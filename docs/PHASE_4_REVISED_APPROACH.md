# Phase 4: Revised Approach - Realistic Maschine Integration

**Date:** 2026-12-19  
**Status:** Research-validated, ready for implementation  
**Key Principle:** We're a **pattern generator + MIDI sender**, not an expansion manager

---

## The Honest Workflow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. PATTERN GENERATION                                       │
│    User selects style (techno, house, etc.)                │
│    App generates 16-step pattern (8 instruments)            │
│    Shows pattern grid                                       │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. PATTERN PREVIEW (Local MIDI Player) ⭐ NEW               │
│    Click [Play] button to hear pattern                     │
│    Uses Web Audio + MIDI instruments synthesis             │
│    Shows transport controls (Play/Stop/Pause/Loop)         │
│    Shows BPM tempo display                                 │
│    User can listen to understand what it will sound like   │
│    (This is NOT the hardware - just a preview!)            │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. USB DETECTION (If using Hardware)                        │
│    User plugs in Maschine                                   │
│    App detects device (5s polling)                          │
│    Status: ✅ "Maschine Connected"                          │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. MANUAL EXPANSION SELECTION (User's responsibility)       │
│    ⚠️  User MANUALLY selects expansion in Maschine GUI      │
│    "Deep Techno" → Loaded on hardware                       │
│    (App shows helpful note: "Select expansion in Maschine") │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. DELIVERY OPTIONS (Choose how to use pattern)             │
│                                                              │
│    [Send to Maschine]  → Send MIDI notes to hardware       │
│    [Export Pattern]    → Save .json/.midi file             │
│    [Copy to Clipboard] → Pattern data as text              │
│    [Keep in Player]    → Continue preview mode             │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. PLAYBACK                                                 │
│    Option A: Maschine receives MIDI notes → plays hardware │
│    Option B: Keep playing in app preview                   │
│    Option C: Export for use elsewhere                      │
│    ✅ Done!                                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## Core Features (MVP)

### 0. Local MIDI Player Preview ⭐ 
**Responsibility:** Frontend MidiSequencer + Web Audio  
**What:** Play pattern in app before sending to hardware  
**How:** 
- MidiSequencer.ts (look-ahead scheduler) ✅ **Already built**
- Web Audio API synthesis for drum sounds
- Transport controls (Play/Stop/Pause/Loop)
- BPM display and tempo adjustment
**Why:** User can hear pattern immediately without hardware, preview before sending
**Status:** ✅ Ready to integrate into UI

### 1. USB Detection
**Responsibility:** Backend MIDI manager  
**What:** Detect Maschine MIDI output port  
**How:** `python-rtmidi` device enumeration + 5s polling  
**UI:** Connection status bar (Disconnected → Searching → Connected)

### 2. Pattern Send (MIDI Notes)
**Responsibility:** MPC Server backend  
**What:** Send 16 MIDI notes (notes 36-51) to Maschine  
**How:** Look-ahead scheduler in MidiSequencer.ts + Backend routing  
**Timing:** 26-30ms latency compensated

### 3. Pattern Export Options
**Responsibility:** Frontend + Backend  
**Options:**
- **Export as JSON** - Pattern grid + metadata
- **Export as .mid file** - Standard MIDI file (can open in DAW)
- **Copy to Clipboard** - Pattern data as text
- **Save to File** - Pattern library on disk

### 4. Documentation/Help
**Responsibility:** UI + README  
**Content:**
- "How to select expansion in Maschine"
- "What MIDI notes map to Maschine pads"
- "Troubleshooting USB connection"
- "Exporting patterns for other uses"

---

## UI Workflow (Updated)

### Status Bar
```
┌──────────────────────────────────────────────┐
│ ✅ Maschine Connected (Waiting for expansion) │
│    Help: Select expansion in Maschine       │
└──────────────────────────────────────────────┘
```

### Pattern Actions
```
[Generate Pattern]
       ↓
[View Grid]
       ↓
┌──────────────────────────────┐
│ Send Pattern Options:        │
│ • Send to Maschine    [→]    │
│ • Export as JSON      [⬇]    │
│ • Export as MIDI      [⬇]    │
│ • Copy to Clipboard   [📋]   │
└──────────────────────────────┘
```

### Help Tooltip
```
"Select expansion in Maschine first:
1. Click Maschine browser
2. Choose your expansion
3. Click 'Send to Maschine'
Pattern will play on selected expansion"
```

---

## Backend MPC Server Structure

### Services (Cleaned Up)

```python
# 1. MIDI Detection (Keep + enhance)
midi_manager.py
├─ Enumerate MIDI devices
├─ Filter for Maschine
├─ Poll connection (5s interval)
└─ Report device status

# 2. MIDI Pattern Sender (Enhance)
midi_pattern_sender.py (rename from midi_manager)
├─ Send MIDI notes to device
├─ Multi-channel routing (CH 1-8)
├─ Velocity mapping
├─ Timing via look-ahead scheduler
└─ Error handling

# 3. Pattern Export (New)
pattern_exporter.py
├─ Export to JSON
├─ Export to MIDI file (.mid)
├─ Export to text (clipboard)
└─ Validation

# 4. Hardware Monitor (New)
hardware_monitor.py
├─ Poll device connection (5s)
├─ Track last seen
├─ Report to UI
└─ Auto-reconnect logic

# DELETE (Not needed)
❌ midi_library_controller.py (bank select - impossible)
❌ expansion_manager.py (can't load expansions)
```

### API Endpoints (Simplified)

```
GET  /api/v1/hardware/devices
     → List available MIDI outputs
     → Response: [{"id": 0, "name": "Maschine MIDI Out", "connected": true}]

POST /api/v1/hardware/send
     → Send pattern as MIDI notes
     → Request: {device_id, pattern_grid, tempo, channels}
     → Response: {status, message_count, latency_ms}

POST /api/v1/patterns/export
     → Export pattern in various formats
     → Request: {pattern_grid, format: "json|midi|text"}
     → Response: file data or downloadable link

GET  /api/v1/hardware/status
     → Get connection status
     → Response: {connected, device_name, last_seen, reason_if_disconnected}
```

---

## Implementation Timeline

### Week 1: USB Detection + Pattern Send
- ✅ MidiSequencer.ts (already done)
- Integrate with backend
- Implement multi-channel routing
- Test MIDI note sending

### Week 2: Pattern Export
- JSON export
- MIDI file export
- Clipboard copy
- File save

### Week 3: UI Integration
- Status bar updates
- Send/Export buttons
- Help tooltips
- Error messaging

### Week 4: Testing & Documentation
- Test with real Maschine (if available)
- Mock Maschine responses (no hardware)
- Document limitations clearly
- Update README

---

## What We're NOT Doing (Clear Boundaries)

| Feature | Why Not | Alternative |
|---------|---------|-------------|
| Auto-load expansions | No MIDI API | User selects manually |
| Bank select (CC 0+32) | Not supported | Documented limitation |
| Scene selection | Unreliable | Focus on MIDI notes |
| Expansion sync | Impossible | Provide export options |
| VST3 support | VST3 limitation | Use VST2/AU |

---

## User Responsibility (Transparent)

**What the app does:**
- ✅ Generate drum patterns
- ✅ Detect Maschine hardware
- ✅ Send MIDI notes (36-51) to hardware
- ✅ Export patterns for use elsewhere

**What the user must do:**
- ⚠️ Manually select expansion in Maschine GUI
- ⚠️ Configure MIDI channels for sounds (optional)
- ⚠️ Set up Maschine parameters

**What the developer can extend:**
- Build custom expansion loader (outside this app)
- Implement expansion API calls (if NI releases SDK)
- Create Lua scripts for Maschine automation
- Build DAW plugins for integration

---

## Export Format Examples

### JSON Export
```json
{
  "name": "Techno Pattern 01",
  "tempo": 128,
  "time_signature": "4/4",
  "instruments": ["kick", "snare", "hihat", "tom"],
  "grid": [
    [100, 0, 80, 0, 90, 0, 100, 0],  // Kick
    [0, 0, 100, 0, 0, 0, 100, 0],     // Snare
    [0, 50, 0, 50, 0, 50, 0, 50],     // Hi-hat
    [0, 0, 0, 100, 0, 0, 0, 100]      // Tom
  ],
  "midi_notes": [36, 38, 42, 45],
  "created_at": "2026-12-19T10:30:00Z"
}
```

### MIDI Export
- Standard .mid file (Type 0, single track)
- Notes: 36-51 (Maschine pad mapping)
- Tempo: Stored as MIDI tempo track
- Velocity: From pattern grid values

---

## Success Criteria

### MVP (Must Have)
- ✅ Detect Maschine when USB connected
- ✅ Send MIDI pattern to hardware
- ✅ Pattern plays on Maschine
- ✅ Clear UI indicating "Select expansion in Maschine"
- ✅ Connection status visible
- ✅ Export pattern to JSON

### Nice-to-Have
- ✅ Export to MIDI file
- ✅ Copy to clipboard
- ✅ Latency visualization
- Help/troubleshooting modal

### Out-of-Scope
- ❌ Automatic expansion loading
- ❌ DAW integration
- ❌ Maschine configuration
- ❌ Expansion metadata syncing

---

## Documentation Strategy

### README Updates
```markdown
## How It Works

1. **Plug in Maschine** - USB detection finds your device
2. **Generate Pattern** - Choose style, generate drum pattern
3. **Select Expansion** - Manually choose expansion in Maschine
4. **Send Pattern** - Click "Send to Maschine"
5. **Play** - Maschine plays your pattern on selected expansion

## Important Limitations

- Expansion selection is **manual** (not automated)
- Requires VST2 or AU version (VST3 not supported)
- MIDI timing: ~26-30ms latency (hardware limitation)
- Multi-channel routing requires manual Maschine configuration

## What You Can Do With Exported Patterns

- Import to DAW
- Use in other drum machines
- Build custom expansion loaders
- Integrate with other tools
```

---

## Code Refactoring Checklist

- [ ] Delete `midi_library_controller.py`
- [ ] Rename `midi_manager.py` → `midi_device_manager.py`
- [ ] Create `midi_pattern_sender.py` (from current send logic)
- [ ] Create `pattern_exporter.py` (JSON, MIDI, text)
- [ ] Create `hardware_monitor.py` (polling, status)
- [ ] Update API endpoints (remove expansion load endpoints)
- [ ] Update UI to remove expansion selector
- [ ] Add help text: "Select expansion in Maschine"
- [ ] Update ARCHITECTURE.md
- [ ] Update README with limitations

---

## Risk Mitigation

### Risk: User confusion about manual expansion selection
**Mitigation:** Show prominent help text, tooltip, documentation link

### Risk: MIDI latency issues
**Mitigation:** Document 26-30ms latency, show in UI, provide offset setting

### Risk: Hardware disconnection during send
**Mitigation:** Connection polling, graceful error handling, retry button

### Risk: Incorrect MIDI note mapping
**Mitigation:** Document pad → note mapping, test with real device (if available)

