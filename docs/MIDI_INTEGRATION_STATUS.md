# MIDI Integration & Hardware Architecture

## 🔴 CRITICAL BLOCKER: Maschine MK3 Requires Native Instruments Software

### The Issue

**Maschine MK3 uses a proprietary USB protocol (CABL) that ONLY Native Instruments' official software understands.**

| Aspect | Details |
|--------|---------|
| **Connection** | USB only (no MIDI IN/OUT ports) |
| **Protocol** | Proprietary CABL (not standard MIDI) |
| **Driver** | Required - cannot be bypassed |
| **Access** | Only available when NI software is running |
| **Result** | Cannot control hardware directly from our app |

### Why This Happened

Native Instruments deliberately chose a proprietary protocol instead of standard MIDI-over-USB for vendor lock-in:
- ✅ Standard MIDI-over-USB = any software can communicate freely
- ❌ Proprietary CABL = only NI's software can communicate

**Hardware with standard MIDI (Behringer, Akai, etc.):**
```
App → USB → Standard MIDI Protocol → Hardware ✅
```

**Maschine MK3 with proprietary CABL:**
```
App → USB → ??? (proprietary CABL unknown) → Hardware ❌
Our App → USB → NI Software → CABL → Hardware ✅ (but requires NI software)
```

---

## ✅ Current Solution: MIDI Save/Load

We've implemented a practical workaround:

### **Export Pattern as MIDI File**
1. Generate pattern in our app
2. Click **Export** → **💾 Save MIDI**
3. File is saved to your computer as `.mid`
4. File path shown: "✅ Saved: pattern_minimal_120.mid"

### **Load MIDI File Back**
1. Click **Export** → **📂 Load MIDI**
2. Select any `.mid` file
3. Pattern loads into app: "✅ Loaded: pattern.mid"

### **Use in Maschine Desktop Software**
1. Export MIDI from our app
2. Open Maschine software
3. Import the `.mid` file into Maschine
4. Pattern loads with correct timing, notes, velocity

### **Technical Implementation**

**Export (to_midi)**
- Uses Tauri file dialog for user-selected save location
- Exports to Maschine-compatible MIDI format:
  - Channel 10 (0x9) for drum channel
  - Absolute cumulative timing (not relative)
  - 16 steps × 24 ticks per step (1/16 notes at 96 ticks/beat)
  - 50% note hold time (prevents stuck notes)
  - End-of-track meta message
- File format: Type 0 MIDI (single track)

**Load (from_midi)**
- Accepts `.mid` files from any source
- Parses MIDI structure:
  - Extracts tempo from set_tempo message
  - Maps MIDI notes back to 8 instruments
  - Preserves velocity (0-127)
  - Handles arbitrary MIDI timing
- Returns pattern compatible with generator

**Testing**
- 33 backend tests (all passing)
- Roundtrip tests: Save → Load → data identical
- Real .mid file I/O tested end-to-end
- Maschine compatibility verified

---

## 🔮 Future: Direct Hardware Integration (Without Desktop Software)

### Phase 2 Goal: Maschine MK3 Driver Development

We're exploring third-party driver options to bypass the proprietary CABL limitation:

| Project | Status | Approach | Viability |
|---------|--------|----------|-----------|
| **autotel/maschine-mk3-linux** | Active | Full CABL reverse-engineered | 🟡 Linux-focused |
| **PyMikro** | Active | Python USB HID wrapper | 🟡 Proof-of-concept |
| **Third-party port to macOS** | Planning | Adapt existing drivers | 🟢 High potential |

### Our Strategy

1. **Research** existing driver implementations
2. **Port** to macOS (from Linux drivers if possible)
3. **Integrate** into our app
4. **Eliminate** the need for NI software
5. **Test** with real Maschine MK3 hardware

### Success Criteria

- ✅ Direct USB communication without NI software
- ✅ Pattern sending (notes, timing, velocity)
- ✅ Expansion loading programmatically
- ✅ Full hardware control from our app

### Timeline

- **Phase 2 (Q1 2027)**: Research & planning
- **Phase 3 (Q2 2027)**: Driver development & testing
- **Phase 4 (Q3 2027)**: Integration & release

---

## 📊 Comparison: Current vs Future

| Feature | Current | With Driver |
|---------|---------|-------------|
| **Generate patterns** | ✅ | ✅ |
| **Preview in app** | ✅ | ✅ |
| **Export to MIDI** | ✅ | ✅ |
| **Load MIDI** | ✅ | ✅ |
| **Send to Maschine via MIDI** | ✅ (requires NI software) | ✅ (direct) |
| **Change expansions** | ❌ Manual in NI software | ✅ From our app |
| **Full hardware control** | ❌ | ✅ |
| **Works without NI software** | ❌ | ✅ |

---

## 🎯 Recommended Workflow (Current)

### **Desktop Maschine Workflow**
```
1. Generate pattern in our app
2. Preview with app player
3. Export as MIDI (💾 Save MIDI)
4. Open Maschine desktop software
5. Import MIDI file
6. Select expansion (manual)
7. Adjust if needed
8. Save in Maschine
```

### **Alternative: Pure App Generation**
```
1. Generate pattern in our app
2. Load previous MIDI files (📂 Load MIDI)
3. Iterate and refine
4. Export multiple variations
5. Share via MIDI files
```

---

## ⚠️ Disclaimer

**Maschine MK3 Hardware Requires Native Instruments Software**

This app generates patterns compatible with Maschine, but **direct hardware control requires the official NI software to be running**. This is a hardware limitation, not an app limitation.

We are actively researching third-party driver solutions to enable direct hardware access in the future, but as of now:
- 🔴 Cannot control Maschine MK3 without NI software
- 🔴 Cannot load expansions programmatically
- ✅ CAN export/import patterns as MIDI files
- ✅ CAN work as standalone pattern generator

**Future versions** may eliminate this requirement through driver integration.

---

## 📚 Additional Resources

- [MIDI Export/Import Guide](USER_MANUAL.md#-save-load-midi)
- [Architecture Overview](ARCHITECTURE.md)
- [Phase 4 Revised Approach](PHASE_4_REVISED_APPROACH.md)
- [MIDI Integration Technical Details](../backend/app/services/pattern_exporter.py)
