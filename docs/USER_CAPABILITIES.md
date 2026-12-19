# Maschine Agent Instrument: What You Can Do

**A complete reference of all user capabilities in one place.**

---

## 🎯 The Complete Feature Set

### **1. Browse Expansions Library** ✅

**What you can do:**
- View all 114+ Maschine expansions
- Search by name (e.g., "Techno", "Deep", "House")
- Filter by genre (Techno, House, Ambient, etc.)
- See expansion details:
  - Description and mood
  - File size in GB
  - Number of sounds included
  - Number of demo patterns
  - Installation status (Installed / Owned / Available)
- Favorite expansions (saved locally on your computer)
- Scroll through paginated grid (loads more as you scroll)

**Where:** Click **[🎵 Libraries]** tab in left sidebar

**Why:** Understand what Maschine expansions are available and pick which ones to use for your patterns

---

### **2. Generate Drum Patterns** ✅

**What you can do:**
- Generate AI-created drum patterns in 5 styles:
  - **Techno** - Hypnotic, groove-oriented (120-130 BPM)
  - **House** - Upbeat, 4-on-the-floor (120-130 BPM)
  - **Tech House** - Hybrid, pocket-driven (120-128 BPM)
  - **Minimal** - Stripped down, sparse (90-110 BPM)
  - **Drum & Bass** - Fast, breakbeats (170-180 BPM)
- Set custom tempo (20-300 BPM)
- Generate with different random seeds for variation
- See 8×16 drum grid with:
  - 8 instruments (Kick, Snare, Hi-Hat, Rim, Toms, Percussion, Bass)
  - 16 steps (16-step sequencer)
  - Velocity values (0-127) for each hit

**Where:** Click **[🎹 Generator]** tab

**Result:** Instant AI-generated pattern tailored to your style and tempo

---

### **3. Preview Patterns in Player** ✅

**What you can do:**
- Play patterns locally without hardware using Web Audio synthesis
- Hear drum sounds in real-time:
  - Kick drum (adjustable pitch)
  - Snare (layered transient + body)
  - Hi-hat (metallic, shimmering)
  - Tom sounds (high, mid, low)
  - Percussion (cowbell, rim, perc hit)
  - Bass (sub-bass synth)
- Controls:
  - **[▶ Play]** - Start playback
  - **[⏹ Stop]** - Stop and reset to beginning
  - **[⏸ Pause]** - Pause and resume from same position
  - **[🔁 Loop]** - Toggle infinite repeat
  - **[- BPM +]** - Adjust tempo on the fly (not regenerate)
  - **Progress bar** - See current position in pattern
- Perfectly synced to pattern BPM
- CPU-efficient (no lag or audio dropouts)

**Where:** Below the pattern grid in Generator tab

**Result:** Hear exactly what your pattern sounds like before sending to hardware

**Note:** This uses Web Audio synthesis (not Maschine expansion sounds). Sounds will differ from hardware, but gives you a good preview.

---

### **4. Send Patterns to Maschine Hardware** ✅

**What you can do (if Maschine is connected via USB):**
- App detects Maschine automatically (checks every 5 seconds)
- Status bar shows:
  - ✅ **Connected** (green) - Maschine ready
  - ⭕ **Not Found** (gray) - No Maschine detected
  - ❌ **Disconnected** (red) - Was connected, now unplugged
  - ⟳ **Searching** (yellow spinner) - Scanning for device
- Send pattern via MIDI:
  - Click **[Send to Maschine]** button
  - Pattern delivers to Maschine over USB
  - Maschine plays pattern with sounds from selected expansion
  - Toast confirmation: ✅ "Pattern sent successfully!"
- Hardware plays the 8-pad pattern on selected expansion

**Where:** When hardware status shows ✅ Connected

**Prerequisites:**
1. Maschine plugged in via USB
2. Expansion already selected in Maschine browser (you do this manually on hardware)
3. MIDI input on Maschine set to Channel 1 (default)

**Result:** Hear your AI-generated pattern played by Maschine hardware with professional expansion sounds

---

### **5. Export Patterns in Multiple Formats** ✅

#### **5A. Export as JSON**
- Get structured JSON data
- Includes:
  - Pattern name, tempo, style, timestamp
  - 8×16 grid with all velocities
  - MIDI note mapping
  - Instrument names
- Use for:
  - Importing into other tools
  - Documentation
  - Backup
- **Action:** Copy to clipboard (toast confirmation)

#### **5B. Export as MIDI File**
- Download .mid file to your computer
- Standard MIDI format (Type 0, single track)
- Proper timing with 96 ticks per beat
- Use for:
  - Importing into DAWs (Ableton, Logic, Pro Tools)
  - Using pattern in other projects
  - Archiving patterns
- **Action:** Download automatically (shows in Downloads folder)

#### **5C. Export as Text**
- Human-readable ASCII grid visualization
- Includes:
  - Pattern name, BPM, style, instruments
  - Velocity indicators (· = off, ▪ = soft, █ = loud)
  - Easy to share or document
- Use for:
  - Sharing with collaborators
  - Documentation
  - Quick reference
- **Action:** Copy to clipboard (toast confirmation)

**Where:** Click **[Export ▼]** button when pattern displayed

**Result:** Pattern data in format you need for your workflow

---

### **6. Connect & Manage Hardware** ✅

**What you can do:**
- Real-time hardware status monitoring
  - Automatic detection (every 5 seconds)
  - Connection state displayed in status bar
  - Device name shown when connected
- Troubleshooting hints:
  - "Plug in Maschine via USB" when not found
  - "Select expansion in Maschine" when connected
- Error recovery:
  - App detects disconnection automatically
  - Re-enables sending when reconnected
  - No manual reset needed

**Where:** Status bar at top of app (always visible)

**Result:** Always know if Maschine is ready to receive patterns

---

### **7. View Project Guides** ✅

**What you can do:**
- After generating a pattern, see step-by-step guide
- 6-step walkthrough specific to:
  - Your selected style (Techno, House, etc.)
  - Your expansion (if applicable)
  - Your workflow (preview, export, send)
- Each step includes:
  - Clear instructions
  - What to expect
  - Tips and tricks
  - Troubleshooting hints
- Interactive guide:
  - Navigate between steps
  - Mark steps as complete
  - Skip ahead if you know what you're doing

**Where:** Click **[📖 Guide]** tab after generating pattern

**Result:** Personalized walkthrough for your workflow

---

## 📊 Workflow Map: What You Can Do → What Happens

```
START IN APP
├─ Browse Library
│  ├─ View 114 expansions
│  ├─ Search/filter
│  └─ Note expansion you want
│
├─ [Manual Step: Select in Maschine Hardware]
│  └─ On hardware, select expansion from browser
│
├─ Generate Pattern
│  ├─ Choose style (5 options)
│  ├─ Set tempo (20-300 BPM)
│  └─ Get 8×16 grid
│
├─ Preview
│  ├─ Click Play
│  ├─ Hear with Web Audio synthesis
│  ├─ Adjust BPM
│  └─ Loop if deciding
│
├─ Decide
│  ├─ Like it? → Continue
│  ├─ Hate it? → Generate new one
│  └─ Want to export? → Jump to Export
│
├─ Send to Maschine (if hardware connected)
│  ├─ Check status: ✅ Connected?
│  ├─ Click [Send to Maschine]
│  └─ Hear pattern with expansion sounds
│
└─ Export (optional)
   ├─ Export as JSON → Copy to clipboard
   ├─ Export as MIDI → Download .mid file
   └─ Export as Text → Copy to clipboard
       └─ Import to DAW or archive
```

---

## ✅ Feature Checklist

| Capability | Status | In-App Location | Notes |
|---|---|---|---|
| Browse 114 expansions | ✅ | Libraries tab | Search + filter works |
| Generate patterns (5 styles) | ✅ | Generator tab | AI-generated, fully random |
| Customize tempo (20-300 BPM) | ✅ | Generator controls | Real-time adjustment |
| Preview with Web Audio | ✅ | Player controls | Kick, snare, hi-hat, toms, perc, bass |
| Play/Stop/Pause/Loop | ✅ | Player buttons | Full transport control |
| Adjust BPM on fly | ✅ | BPM +/- buttons | No regeneration needed |
| Detect Maschine connection | ✅ | Status bar | Automatic, every 5 seconds |
| Send MIDI pattern | ✅ | Send button | Hardware-accurate timing |
| Export as JSON | ✅ | Export menu | Copy to clipboard |
| Export as MIDI | ✅ | Export menu | Download .mid file |
| Export as Text | ✅ | Export menu | Copy to clipboard |
| View project guides | ✅ | Guide tab | Style-specific walkthrough |
| Favorite expansions | ✅ | Library cards | Saved locally |

---

## 🚫 What You CANNOT Do (By Design)

| Action | Status | Why | Alternative |
|---|---|---|---|
| Load expansions via MIDI | ❌ | Hardware limitation (no MIDI API) | Select manually in Maschine |
| Edit pattern grid | ❌ | Not implemented yet | Export and edit in DAW |
| Save patterns in app | ❌ | Focus on export (not archiving) | Export as JSON/MIDI |
| VST3 support | ❌ | macOS only has VST2 | Use VST2 or standalone |
| Plugin in DAW | ❌ | Standalone app only | Export patterns, use in DAW |

---

## 📱 Cross-Platform Support

| Platform | Status | Features |
|---|---|---|
| **macOS** | ✅ Full | All features (Tauri native app) |
| **Windows** | ⏳ Planned | Same features, different build |
| **Linux** | ⏳ Planned | Same features, different build |
| **Web** | ⏳ Potential | Browser-based version possible |

---

## 🎓 Learning Path

**New to the app? Here's what to try first:**

1. **[Get Started Guide](GETTING_STARTED_MASCHINE.md)** (5 min)
   - Learn the basic workflow
   - Understand the 5-step process

2. **[Library & Workflow](LIBRARY_AND_WORKFLOW.md)** (10 min)
   - Understand expansions
   - Learn how to connect them

3. **Launch the app and try:**
   - Generate a pattern (Techno, 120 BPM)
   - Click Play to preview
   - Export as JSON or MIDI
   - [Optional] Connect Maschine and send pattern

4. **If stuck:**
   - Check [Troubleshooting Guide](TROUBLESHOOTING.md)
   - Look for specific problem in GETTING_STARTED FAQ

---

## 🔧 Technical Details

### Audio Engine
- **Web Audio API** for preview synthesis
- **MIDI.js** for hardware communication
- **Tauri** for native macOS app
- **FastAPI** backend at 127.0.0.1:8765

### Hardware Communication
- **5-second poll interval** for connection detection
- **100-200ms look-ahead scheduler** for timing accuracy
- **26-30ms expected MIDI latency** (hardware limitation, not app)
- **Channel 1** for pattern delivery (default)

### Data Formats
- **JSON**: Complete pattern + metadata
- **MIDI**: Type 0 file, 96 ticks per beat, proper timing
- **Text**: Human-readable ASCII grid

---

## 📞 Need Help?

- **[Troubleshooting Guide](TROUBLESHOOTING.md)** - Most common issues
- **[Library & Workflow](LIBRARY_AND_WORKFLOW.md)** - Expansion connection help
- **[Getting Started](GETTING_STARTED_MASCHINE.md)** - Basic workflow
- **[GitHub Issues](https://github.com/HSchreier/maschine-agent-instrument/issues)** - Report bugs
- **[GitHub Discussions](https://github.com/HSchreier/maschine-agent-instrument/discussions)** - Ask questions

---

**You're all set! Start with [Getting Started Guide](GETTING_STARTED_MASCHINE.md) and generate your first pattern. 🎵**
