# User Manual: Maschine Agent Instrument

**Goal-oriented guide: "I want to [task]" → Here's how**

---

## 📋 Quick Navigation

### **I want to...**

| Task | Time | Link |
|------|------|------|
| **Generate a drum pattern** | 5 min | [→ How to Generate](#-how-to-generate-a-pattern) |
| **Hear my pattern** | 2 min | [→ How to Preview](#-how-to-preview-your-pattern) |
| **Send to Maschine hardware** | 3 min | [→ How to Send to Hardware](#-how-to-send-to-maschine) |
| **Export for my DAW** | 2 min | [→ How to Export](#-how-to-export-patterns) |
| **Find the right expansion** | 10 min | [→ How to Browse Expansions](#-how-to-browse-expansions) |
| **Learn how patterns work** | 15 min | [→ Learning Resources](#-learning-resources) |
| **Troubleshoot issues** | 5 min | [→ Troubleshooting](#-troubleshooting) |
| **Control from Claude.app** | (future) | [→ MCP Remote Control](#-mcp-remote-control-phase-5) |

---

## 🎯 How to Generate a Pattern

**Goal**: Create a 16-step drum groove in seconds

### **5-Minute Quick Version**

```
1. Open app → Click [🎹 Generator]
2. Style: Pick from 5 options (Techno, House, etc.)
3. Tempo: Set 20-300 BPM
4. Click [Generate]
5. See 8×16 pattern grid
✅ Done! Pattern created.

Time: 1-2 seconds for generation
Next: Preview it or send to Maschine
```

### **Detailed Explanation**

**Step 1: Understand Styles**
```
5 styles available, each with unique characteristics:

TECHNO (120-130 BPM)
- Hypnotic, repetitive, driving
- Kick usually on downbeats
- Sparse hi-hat, strong snare
- Use for: Late night, hypnotic vibes

HOUSE (120-130 BPM)
- Upbeat, energetic, groove-based
- Kick on every beat (4-on-the-floor)
- Busy hi-hat, funky snare
- Use for: Dancing, parties, energy

TECH HOUSE (120-128 BPM)
- Blend of techno + house
- Pocket-driven, groove-oriented
- Syncopated kick, pocket snare
- Use for: Transition sets, groove

MINIMAL (90-110 BPM)
- Stripped down, sparse, hypnotic
- Kick on downbeats only
- Minimal hi-hat, rare snare
- Use for: Meditation, focus, minimal vibes

DRUM & BASS (170-180 BPM)
- Fast, complex, breakbeat-based
- Syncopated kick, busy drums
- Complex hi-hat patterns
- Use for: Breaks, fast sets, energy
```

**Step 2: Set Tempo**
```
Range: 20-300 BPM

Common tempos:
60-90 BPM    = Slow, ambient
90-110 BPM   = Minimal, acid
120-130 BPM  = Techno, house (most common)
140-160 BPM  = Tech house, faster
170-180 BPM  = Drum & Bass
200+ BPM     = Extreme (rarely used)

Tip: Use typical tempo for style:
- Techno? Use 128 BPM
- House? Use 125 BPM
- Minimal? Use 95 BPM
```

**Step 3: Generate**
```
Click [Generate] button
App creates random pattern:
- 8 instruments (kick, snare, hihat, etc.)
- 16 steps (16-beat sequence)
- Respects musical conventions
- Varies by random seed

Result: 8×16 grid with velocities (0-127)

Don't like it?
Click [Generate] again → Different pattern
Keep clicking until satisfied
```

**Step 4: Understand Your Pattern**
```
Grid shows:
- Rows = 8 drum instruments
- Columns = 16 steps
- Cell values = Velocity (how hard)

Example:
█ = Loud hit (100-127)
▓ = Medium hit (50-100)
░ = Soft hit (1-50)
  = Silent (0)

What it means:
Row 1: Kick pattern (which beats get kick)
Row 2: Snare pattern (which beats get snare)
Rows 3-8: Hi-hat, toms, percussion, bass patterns

Relationship to music:
Steps 1, 5, 9, 13 = Beats 1, 2, 3, 4 (downbeats)
Steps 2, 4, 6, 8, etc. = Syncopation points
```

---

## ▶️ How to Preview Your Pattern

**Goal**: Hear what your pattern sounds like before sending to hardware

### **2-Minute Quick Version**

```
1. Generated pattern displayed
2. Click [▶ Play] button
3. Hear pattern immediately
4. Use [⏸ Pause] [⏹ Stop] [🔁 Loop] [±BPM] as needed
✅ Done! You heard your pattern.

Time: 10-30 seconds listening
Next: Like it? Send to Maschine. Hate it? Generate new one.
```

### **Detailed Explanation**

**What You're Hearing**
```
Web Audio synthesis (not Maschine expansion sounds):
- Kick drum (adjustable pitch)
- Snare (layered transient + body)
- Hi-hat (metallic, shimmering)
- Toms (high, mid, low pitched)
- Percussion (cowbell, perc hit)
- Bass (sub-bass synth)

Quality: Good for preview, different from expansion sounds
Purpose: Hear groove before sending to hardware
Benefit: Avoid sending patterns you don't like
```

**Control Buttons**

| Button | What it does | When to use |
|--------|---|---|
| **[▶ Play]** | Start from beginning | When you want to hear pattern |
| **[⏹ Stop]** | Stop and reset | Done listening, move on |
| **[⏸ Pause]** | Pause without resetting | Analyze specific section |
| **[🔁 Loop]** | Infinite repeat | Decide if you like it |
| **[-] BPM [+]** | Adjust tempo on the fly | Try different speeds |

**How to Analyze While Playing**
```
During playback, listen for:
1. Kick pattern (how often does kick play?)
2. Snare hits (on 2 & 4, or syncopated?)
3. Hi-hat (constant or sparse?)
4. Overall groove (feels right?)
5. Energy level (matches your vision?)

Decision tree:
✅ Love it? → Send to Maschine next
⚠️ Good but modify? → Generate new variation
❌ Hate it? → Click Generate for different pattern
📥 Want to export? → Click Export menu
```

**Advanced: Preview Workflow**

```
Scenario: Testing different tempos

1. Play at 120 BPM (default)
   → Sounds a bit slow
2. Click [+] five times → 125 BPM
3. Play again
   → Better! This is the tempo
4. Keep this BPM for hardware
5. Approve for sending
```

---

## 🔌 How to Send to Maschine

**Goal**: Deliver your pattern to Maschine hardware via MIDI

### **3-Minute Quick Version**

```
1. Plug Maschine in via USB (wait 5 sec)
2. App shows ✅ Connected status
3. On Maschine: Select expansion (manual, 2 sec)
4. In app: Click [Send to Maschine]
5. Toast shows ✅ Pattern sent!
✅ Done! Pattern playing on Maschine.

Time: Total ~10 seconds
Next: Enjoy your pattern on hardware!
```

### **Detailed Explanation**

**Before Sending: Essential Setup**

**Requirement 1: Plug in Maschine**
```
1. Plug Maschine USB to computer
2. Turn on Maschine
3. Wait 5 seconds
4. App detects (status bar updates to ✅)

Status bar shows:
✅ Maschine Connected (green)
⭕ Maschine Not Found (gray) - try again
❌ Maschine Disconnected (red) - reconnect
⟳ Maschine Searching (yellow) - wait
```

**Requirement 2: Select Expansion (MANUAL STEP)**
```
⚠️ CRITICAL: This is the most important step!

On Maschine hardware:
1. Press [Browse] button
2. Navigate to: Expansions / Libraries
3. Find expansion you want
   Example: "Deep Techno Sounds"
4. Select it and confirm
5. Maschine display shows selected expansion

Why manual?
- Hardware limitation (no MIDI API for expansion loading)
- You get control (choose exactly what you want)
- No surprises (you see what's loaded)
- Takes 2 seconds max

What if you forget?
- Maschine will play pattern but sound weird
- Go back to Step 2 above
- Select correct expansion
- Send pattern again
```

**Step 3: Send Pattern**

```
In app:
1. Verify status shows ✅ Connected
2. Click [Send to Maschine] button

What happens:
1. App prepares MIDI data
2. Maps pattern to MIDI notes (pads)
3. Sends via USB (100-200ms)
4. Toast notification: ✅ "Pattern sent!"

Result: Maschine receives pattern
```

**Step 4: Hear Pattern on Hardware**

```
Maschine receives MIDI pattern
     ↓
Plays with selected expansion sounds
     ↓
You hear professional drum groove!

Success indicators:
✅ You hear drums playing
✅ Sounds match the expansion vibe
✅ Timing is tight, not delayed
✅ All 8 drums playing correctly
```

**Troubleshooting: Pattern Won't Play**

```
Check these in order:

1. Is Maschine connected?
   → Status bar shows ✅ Connected?
   → If not, plug in and wait 5 seconds

2. Is expansion selected on Maschine?
   → Check Maschine display
   → If not, follow "Select Expansion" step above
   → Most common issue!

3. Is audio working on Maschine?
   → Check speakers/headphones
   → Check volume on hardware
   → Unmute if muted

4. Is MIDI input on Channel 1?
   → Default is usually Channel 1
   → Check Maschine MIDI settings
   → Adjust if needed

If still no sound:
- Restart Maschine
- Restart app
- Try again
- Ask on Discord/GitHub Issues
```

---

## ⬇️ How to Export Patterns

**Goal**: Save pattern in different formats for different uses

### **Quick Reference**

```
3 export formats available:

JSON format → Copy to clipboard
├─ For: Sharing, archiving, data
├─ Click: Export → Export as JSON
├─ Result: Structured data copied

MIDI format → Download file
├─ For: Import to DAW (Ableton, Logic, etc.)
├─ Click: Export → Export as MIDI
├─ Result: pattern.mid file in Downloads

Text format → Copy to clipboard
├─ For: Forums, documentation, sharing
├─ Click: Export → Copy as Text
├─ Result: Human-readable grid copied
```

### **Detailed: Each Format**

**Export 1: JSON (For Data/Archiving)**

```
What you get:
{
  "name": "Deep Groove",
  "tempo": 128,
  "style": "techno",
  "grid": [[100, 0, 80, ...], ...],
  "midi_notes": [36, 38, 42, 46, 43, 45, 41, 49],
  "created_at": "2026-12-19T14:30:00Z"
}

How to use:
1. Click [Export ▼] → Export as JSON
2. Data copied to clipboard
3. Paste into:
   - Text editor (save as .json)
   - Discord message (share)
   - Email
   - Spreadsheet
   - Wherever you want to store

Why JSON?
✅ Structured (can parse/process)
✅ Universal (readable by any tool)
✅ Shareable (copy/paste anywhere)
✅ Archivable (backup your patterns)
```

**Export 2: MIDI (For DAW)**

```
What you get:
- .mid file (standard music format)
- 16 steps of MIDI data
- Proper timing and velocities
- Opens in any DAW

How to use:
1. Click [Export ▼] → Export as MIDI
2. File downloads (pattern.mid)
3. Open your DAW (Ableton, Logic, etc.)
4. File → Import → Select pattern.mid
5. MIDI appears as track/clip
6. Edit, transpose, copy, modify

DAW-specific steps:
Ableton Live:
  → Drag pattern.mid onto Live set
  → Creates MIDI clip
  → Edit in Piano Roll

Logic Pro:
  → File → Open → pattern.mid
  → Creates new project
  → Edit in Piano Roll

Pro Tools:
  → File → Import → MIDI
  → Creates new MIDI track
  → Full editing

Why MIDI?
✅ Standard format (all DAWs support)
✅ Fully editable (transpose, timing, etc.)
✅ Shareable (send to other producers)
✅ Archivable (backup your patterns)
```

**Export 3: Text (For Documentation/Forums)**

```
What you get:
Deep Groove | 128 BPM | Techno

Kick    |████|  |████|  |████|  |████|
Snare   |  |████|  |████|  |████|  |
Hi-Hat  |▪|▪|▪|▪|▪|▪|▪|▪|▪|▪|▪|▪|▪|▪|▪|
...etc.

How to use:
1. Click [Export ▼] → Copy as Text
2. Data copied to clipboard
3. Paste into:
   - Production forums
   - Discord message
   - Reddit post
   - Documentation
   - Email
   - Blog post

Why Text?
✅ Human-readable (people understand it)
✅ Shareable (forums, social media)
✅ Archivable (easy to search)
✅ Professional (shows pattern details)
```

### **Real-World Export Workflows**

```
Scenario 1: Share pattern on Discord
1. Click Export → Copy as Text
2. Open Discord
3. Paste message
4. Friends see pattern grid
5. Can discuss ("Add more snare on step 10")

Scenario 2: Use pattern in Ableton
1. Click Export → Export as MIDI
2. Open Ableton
3. Drag pattern.mid to track
4. Now have 16-step MIDI in Live
5. Can edit, loop, transpose, etc.

Scenario 3: Archive for backup
1. Click Export → Export as JSON
2. Save to file (pattern_name.json)
3. Upload to cloud (Google Drive, Dropbox)
4. Can recreate pattern anytime
```

---

## 🎵 How to Browse Expansions

**Goal**: Find the right Maschine expansion for your pattern

### **10-Minute Exploration Workflow**

```
1. Click [🎵 Libraries] tab (1 sec)
2. See 114 expansion cards (observe)
3. Read descriptions (find vibe you want)
4. Try different genres (click buttons)
5. Search keywords ("deep", "techno", etc.)
6. Click heart to favorite (save locally)
7. Note expansion name
8. Go to Generator (ready to create)
9. Select same expansion in Maschine
10. Generate pattern (know exact sounds)

Time: 10 minutes
Result: Know which expansion to use
```

### **Finding by Genre**

```
Genre buttons show:
[All (114)] [Techno (28)] [House (15)] [Minimal (12)] ...

Click genre button:
1. See only expansions in that genre
2. Read descriptions
3. Check installation status
4. Find favorite

Example workflow:
"I want a dark techno vibe"
1. Click [Techno]
2. See 28 techno expansions
3. Read descriptions for "dark" keywords
4. Find "Deep Techno Sounds"
5. See it's [✅ Installed]
6. Click heart (favorite it)
```

### **Finding by Search**

```
Search box at top of library

Type keywords:
- "Deep" → Find dark/deep expansions
- "Dark" → Find dark-sounding expansions
- "Hypnotic" → Find hypnotic vibes
- "Industrial" → Find harsh/industrial
- "House" → Find house-focused
- "Kick" → Find kick-focused
- Etc.

Results filter in real-time
Works in name + description
```

### **Understanding Expansion Cards**

```
Each card shows:

┌──────────────────────┐
│ [Image or Icon]      │ ← Expansion visual
│        ♥             │ ← Favorite (click to save)
│                      │
│ Expansion Name       │ ← Title
│ Vibe/mood text       │ ← Description
│                      │
│ 📦 2.5GB 🔊240      │ ← Size, sound count
│                      │
│ [Genre1] [Genre2]    │ ← Clickable genre tags
│                      │
│ [✅ Installed]       │ ← Status
└──────────────────────┘

What each means:
📦 2.5GB     = How much disk space
🔊240       = Number of sounds
✅ Installed = Ready to use
📦 Owned     = Purchased, needs install
🛒 Available = For sale
```

---

## 📚 Learning Resources

### **Need Help Understanding?**

```
I want to understand...        Read...

Pattern structure              COMPREHENSIVE_HOW_TO_GUIDE.md → Part 2
Library/expansions             LIBRARY_AND_WORKFLOW.md
Hardware connection            GETTING_STARTED_MASCHINE.md
All features                   USER_CAPABILITIES.md
MCP remote control             MCP_REMOTE_CONTROL_CONCEPT.md
Troubleshooting               TROUBLESHOOTING.md
```

---

## 🆘 Troubleshooting

### **Common Issues & Solutions**

```
ISSUE: "Maschine not detected"
SOLUTION:
1. Check USB cable firmly plugged in
2. Try different USB port
3. Restart Maschine
4. Restart app
5. Wait 10 seconds for detection

ISSUE: "Pattern won't play on Maschine"
SOLUTION:
1. ✅ Is Maschine showing ✅ Connected?
2. ✅ Did you select expansion on hardware?
3. ✅ Is audio output working (speakers)?
4. If all yes, restart both and try again

ISSUE: "Pattern sounds weird/wrong"
SOLUTION:
1. Check if correct expansion selected
2. Try different expansion
3. Try different pattern
4. Check if MIDI input is Channel 1

ISSUE: "Export won't work"
SOLUTION:
1. Try different format (JSON, MIDI, Text)
2. Try refreshing app
3. Try again
```

---

## 🚀 MCP Remote Control (Phase 5+)

**Future feature: Control from Claude.app**

```
When available:

In Claude.app:
User: "Generate dark house pattern at 128 BPM"
Claude: Generates + sends to your Maschine
Result: Pattern on hardware instantly

More in: MCP_CLAUDE_INTEGRATION_CONCEPT.md
```

---

## 📞 Still Need Help?

| Resource | For |
|----------|-----|
| **[Troubleshooting Guide](TROUBLESHOOTING.md)** | Common problems |
| **[Comprehensive How-To](docs/COMPREHENSIVE_HOW_TO_GUIDE.md)** | Detailed feature explanations |
| **[Library & Workflow](docs/LIBRARY_AND_WORKFLOW.md)** | Understanding expansions |
| **[GitHub Issues](https://github.com/HSchreier/maschine-agent-instrument/issues)** | Report bugs |
| **[GitHub Discussions](https://github.com/HSchreier/maschine-agent-instrument/discussions)** | Ask questions |

---

**Pick a task above and start. You've got this!** 🎵

Each task is designed to take 2-10 minutes. Start with "Generate a Pattern" for quickest win.
