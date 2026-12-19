# MCP Remote Control: UI/UX Mockups

**Visual designs for Claude controlling Maschine app remotely**

---

## 🎨 Design System

### **Colors** (from existing design system)
```
Primary: #EC3013 (Maschine red)
Secondary: #1a1a1a (dark background)
Accent: #00ff00 (neon green for Claude)
Text: #ffffff (white)
Muted: #666666 (gray)
```

### **Typography**
```
Display: Inter Bold
Body: Inter Regular
Mono: Courier New (for code/commands)
```

---

## 📱 Mockup 1: App with Claude Control Panel

```
┌─────────────────────────────────────────────────────┐
│  🎛️ Maschine Agent Instrument                       │
├─────────────────────────────────────────────────────┤
│ ✅ Maschine Connected  🔒 Claude Connected         │
├──────────────────────┬──────────────────────────────┤
│                      │                              │
│  [🎹 Generator]      │  💬 Ask Claude Panel        │
│  [🎵 Libraries]      │  ═════════════════════════  │
│  [📖 Guide]          │                              │
│  [⬇️ Export]          │  "Generate a dark techno"   │
│                      │  "pattern at 128 BPM and"   │
│                      │  "send it to my Maschine"   │
│                      │                              │
│                      │  [⟳ Generating...] (50%)    │
│                      │                              │
│  CURRENT PATTERN     │  ✅ Pattern generated       │
│  ═════════════════   │  ⟳ Sending to Maschine...  │
│                      │                              │
│  ████████████████    │  ✅ Sent!                   │
│  ░░░░░░░░░░░░░░░░    │                              │
│  ████░░░░██████░░    │  Next step: Listen on       │
│  ░░░░████░░░░░░░░    │  Maschine or regenerate    │
│                      │                              │
│  [▶ Play] [⏹ Stop]  │  [Clear] [Copy] [Export]   │
│                      │                              │
└──────────────────────┴──────────────────────────────┘
```

---

## 📱 Mockup 2: Claude Control Flow

### **Step 1: User Types Request**
```
┌─────────────────────────────────────────────────────┐
│  💬 Ask Claude                                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  You:                                               │
│  "Generate a minimal pattern, sparse and hypnotic,  │
│   105 BPM, then send it to Maschine"                │
│                                                      │
│  [Submit]                                           │
│                                                      │
└─────────────────────────────────────────────────────┘
```

### **Step 2: Claude Responds + Acts**
```
┌─────────────────────────────────────────────────────┐
│  💬 Ask Claude                                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  You:                                               │
│  "Generate a minimal pattern, sparse and hypnotic,  │
│   105 BPM, then send it to Maschine"                │
│                                                      │
│  Claude:                                            │
│  "Got it! Creating a sparse minimal pattern at 105  │
│   BPM. I'll send it to your Maschine..."           │
│                                                      │
│  [⟳ Generating pattern...]                        │
│                                                      │
│  [Pattern details shown below]                      │
│                                                      │
└─────────────────────────────────────────────────────┘
```

### **Step 3: Status Updates**
```
┌─────────────────────────────────────────────────────┐
│  💬 Ask Claude                                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Claude:                                            │
│  "✅ Pattern created! 🎵"                          │
│                                                      │
│  Pattern Details:                                   │
│  ├─ Style: Minimal                                  │
│  ├─ Tempo: 105 BPM                                  │
│  ├─ Vibe: Sparse, hypnotic                         │
│  └─ Kick pattern: Downbeats only                   │
│                                                      │
│  [⟳ Sending to Maschine...]                       │
│                                                      │
│  Then:                                              │
│  "✅ Sent to Maschine! The pattern is now playing  │
│      with your selected expansion. What do you     │
│      think?"                                        │
│                                                      │
│  [Like it] [Modify] [Try another] [Export]        │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 📱 Mockup 3: Status Bar Updates

### **Idle State** (Claude ready)
```
┌─────────────────────────────────────────────────────┐
│ ✅ Maschine Connected  💬 Claude Ready              │
│ (green background)                                  │
└─────────────────────────────────────────────────────┘
```

### **Generating State**
```
┌─────────────────────────────────────────────────────┐
│ ⟳ Generating Pattern...  [████░░░░░░] 40%          │
│ (yellow background, animated spinner)              │
└─────────────────────────────────────────────────────┘
```

### **Sending State**
```
┌─────────────────────────────────────────────────────┐
│ ⟳ Sending to Maschine...  [████████░░] 85%         │
│ (yellow background)                                 │
└─────────────────────────────────────────────────────┘
```

### **Success State**
```
┌─────────────────────────────────────────────────────┐
│ ✅ Pattern Playing!  🎵 Hardware Ready              │
│ (green background, fades to normal after 5 sec)    │
└─────────────────────────────────────────────────────┘
```

### **Error State**
```
┌─────────────────────────────────────────────────────┐
│ ❌ Maschine Disconnected  Please plug in USB        │
│ (red background)                                    │
└─────────────────────────────────────────────────────┘
```

---

## 📱 Mockup 4: Batch Generation (5 Patterns)

```
┌─────────────────────────────────────────────────────┐
│  💬 Ask Claude                                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  You:                                               │
│  "Create a 5-pattern dark techno set. Each 128 BPM.│
│   Pattern 1: Heavy kick. Pattern 2: Hypnotic.      │
│   Pattern 3: Industrial. Pattern 4: Stripped.      │
│   Pattern 5: Climax. Send all to Maschine."        │
│                                                      │
│  Claude:                                            │
│  "Starting batch generation of 5 patterns..."      │
│                                                      │
│  [1] ✅ Heavy Kick Pattern          [Sending...]   │
│  [2] ⟳ Hypnotic Pattern             [Generating]   │
│  [3] ⭘ Industrial Pattern           [Queued]       │
│  [4] ⭘ Stripped Pattern             [Queued]       │
│  [5] ⭘ Climax Pattern               [Queued]       │
│                                                      │
│  Overall: [████░░░░░░░░░░░] 20% (1 of 5)           │
│                                                      │
│  Then:                                              │
│  "✅ All 5 patterns created and sent! Your set is  │
│      ready. Each pattern is queued on Maschine."   │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 📱 Mockup 5: Interactive Refinement

### **Claude Suggests, User Decides**

```
┌─────────────────────────────────────────────────────┐
│  💬 Ask Claude                                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  You:                                               │
│  "This pattern is good but add more snare hits"    │
│                                                      │
│  Claude:                                            │
│  "Adding snare on 6, 10, 14 for more drive..."    │
│                                                      │
│  [⟳ Modifying pattern...]                         │
│                                                      │
│  Then:                                              │
│  "✅ Updated! Now you have:                        │
│      - Original kick pattern (1, 5, 9, 13)        │
│      - Snare hits on 2, 4, 6, 10, 14 (syncopated)│
│      - Hi-hat fills on even sixteenths            │
│                                                      │
│      This creates more driving groove. Ready to    │
│      send?"                                         │
│                                                      │
│  [Send Now] [Preview First] [Modify More]         │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 📱 Mockup 6: Learning Mode (Claude Teaches)

```
┌─────────────────────────────────────────────────────┐
│  💬 Ask Claude                                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  You:                                               │
│  "Teach me how drum patterns work"                 │
│                                                      │
│  Claude:                                            │
│  "Great question! Drum patterns have 16 steps:    │
│                                                      │
│   BASIC STRUCTURE:                                 │
│   • Kick: Downbeats (1, 5, 9, 13) = Heavy         │
│   • Snare: 2 & 4 = Classic backbeat               │
│   • Hi-Hat: Fills space = Groove                  │
│                                                      │
│   EXAMPLE (what I generated):                      │
│   K S K S = Kick Snare pattern repeated 4x        │
│                                                      │
│   VARIATION:                                        │
│   K S K SK = Add extra snare = More energy        │
│                                                      │
│   Want me to show you examples? I can generate:   │
│   • A simple 4-on-the-floor kick pattern          │
│   • A syncopated house groove                     │
│   • A minimal techno pattern                      │
│                                                      │
│  [Show Simple] [Show House] [Show Minimal]        │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 📱 Mockup 7: Error Handling

### **Claude Detects Hardware Issue**
```
┌─────────────────────────────────────────────────────┐
│  💬 Ask Claude                                       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  You:                                               │
│  "Send the pattern to Maschine"                    │
│                                                      │
│  Claude:                                            │
│  "⚠️ I notice Maschine isn't connected. Here's     │
│      what to do:                                    │
│                                                      │
│      1️⃣  Plug in Maschine via USB                 │
│      2️⃣  Wait 5 seconds for connection            │
│      3️⃣  Select your expansion in Maschine        │
│      4️⃣  Try again                                 │
│                                                      │
│      Once connected, I'll see ✅ here and can      │
│      send your pattern."                            │
│                                                      │
│  [⚠️ Connection Status] [Retry When Ready]         │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 📱 Mockup 8: Side Panel (Closed View)

```
┌──────────────────────────────────────────────────┐
│  🎛️ Maschine Agent Instrument                   │
├────────────────────────────┬────────────────────┤
│                            │  💬 [Claude Panel] │
│  [🎹 Generator]            │                    │
│  [🎵 Libraries]            │  Slide in →        │
│  [📖 Guide]                │                    │
│  [⬇️ Export]                │  (Closed state)    │
│                            │                    │
│  CURRENT PATTERN           │                    │
│  ════════════════          │                    │
│  ████████████████          │                    │
│  ░░░░░░░░░░░░░░░░          │                    │
│  ████░░░░██████░░          │                    │
│  ░░░░████░░░░░░░░          │                    │
│                            │                    │
│  [▶ Play] [⏹ Stop]        │                    │
│                            │                    │
└────────────────────────────┴────────────────────┘
```

### **Side Panel (Open View)**
```
┌──────────────────────────────────────────────────┐
│  🎛️ Maschine Agent Instrument                   │
├────────────────────────┬──────────────────────────┤
│                        │ 💬 Ask Claude  [×]       │
│  [🎹 Generator]        ├──────────────────────────┤
│  [🎵 Libraries]        │                          │
│  [📖 Guide]            │ "Generate a groove"     │
│  [⬇️ Export]            │                          │
│                        │ [████░░░░] 50%          │
│  CURRENT PATTERN       │                          │
│  ════════════════      │ ✅ Pattern created       │
│  ████████████████      │                          │
│  ░░░░░░░░░░░░░░░░      │ Ready to send?           │
│  ████░░░░██████░░      │                          │
│  ░░░░████░░░░░░░░      │ [Send] [Modify]         │
│                        │                          │
│  [▶ Play] [⏹ Stop]    │                          │
│                        │                          │
└────────────────────────┴──────────────────────────┘
```

---

## 📱 Mockup 9: Mobile Version (iPhone/iPad)

```
┌─────────────────────────────────┐
│  🎛️ Maschine            [Menu]   │
├─────────────────────────────────┤
│ ✅ Connected  💬 Claude         │
│                                  │
│ [🎹 Gen] [🎵 Lib] [📖 Guide]   │
│                                  │
│ PATTERN                          │
│ ░░░░░░░░░░░░░░░░░░             │
│ █░█░█░█░█░█░█░█░█░             │
│ ░░░░░░░░░░░░░░░░░░             │
│ ░█░█░█░█░░░░░░░░░░             │
│                                  │
│ [▶] [⏹] [Loop]                  │
│ BPM: 120  [+] [-]              │
│                                  │
│ [💬 Ask Claude]                 │
│                                  │
│ ┌─────────────────────────────┐  │
│ │ "Generate pattern"          │  │
│ │ [Send]                      │  │
│ │                             │  │
│ │ Claude: ✅ Sending...      │  │
│ │ [────────░░░░░] 60%        │  │
│ └─────────────────────────────┘  │
│                                  │
└─────────────────────────────────┘
```

---

## 🎨 Mockup 10: Status Indicators

### **Connection Indicators**
```
┌─────────────────────────────────────────────────┐
│  Status Indicators                               │
├─────────────────────────────────────────────────┤
│                                                  │
│  Hardware:                                       │
│  ✅ Maschine Connected         (green dot)      │
│  ⭕ Maschine Not Found         (gray dot)       │
│  ❌ Maschine Disconnected      (red dot)        │
│  ⟳ Maschine Searching         (yellow spinner) │
│                                                  │
│  Claude MCP:                                     │
│  💬 Claude Ready              (green dot)       │
│  ⭘ Claude Connecting         (yellow spinner) │
│  ❌ Claude Offline            (gray dot)        │
│                                                  │
│  Operations:                                     │
│  ⟳ Generating Pattern...      (spinner + %)    │
│  ✅ Pattern Ready              (green checkmark)│
│  ⟳ Sending to Maschine...     (spinner + %)    │
│  ✅ Pattern Playing!           (green, animated)│
│                                                  │
└─────────────────────────────────────────────────┘
```

---

## 🎨 Mockup 11: Interaction Flow Diagram

```
USER INTERACTION FLOW:
════════════════════════════════════════════════════

User clicks [💬 Ask Claude]
         ↓
Claude panel opens (slide in from right)
         ↓
User types: "Generate pattern and send"
         ↓
User clicks [Submit] or presses Enter
         ↓
Status: ⟳ Generating Pattern...
         ↓
Claude calls: generate_pattern() MCP tool
         ↓
App generates pattern (1-2 seconds)
         ↓
Status: ✅ Pattern Created
         ↓
Claude calls: send_pattern_to_maschine() MCP tool
         ↓
Status: ⟳ Sending to Maschine...
         ↓
MIDI sent to hardware (100-200ms)
         ↓
Status: ✅ Pattern Playing!
         ↓
Claude panel shows:
│ ✅ Pattern sent!
│ [Like it] [Modify] [Try Another] [Export]
         ↓
User clicks [Like it] or [Modify] or [Try Another]
         ↓
Next iteration...
```

---

## 🎨 Mockup 12: Command Examples

```
┌─────────────────────────────────────────────────┐
│  Suggested Commands (Help Dialog)                │
├─────────────────────────────────────────────────┤
│                                                  │
│  GENERATION:                                     │
│  "Generate a dark techno pattern"               │
│  "Make me a 128 BPM house groove"              │
│  "Create a minimal drum pattern, 105 BPM"      │
│                                                  │
│  WITH SENDING:                                   │
│  "Generate and send a pattern to Maschine"     │
│  "Create 5 different patterns and send them"   │
│                                                  │
│  MODIFICATION:                                   │
│  "Make it faster"                               │
│  "Add more snare hits"                         │
│  "Make it sparser"                              │
│                                                  │
│  LEARNING:                                       │
│  "Explain how drum patterns work"              │
│  "What makes a good kick pattern?"             │
│  "Show me different groove types"              │
│                                                  │
│  TROUBLESHOOTING:                                │
│  "Why isn't it playing?"                       │
│  "What do I do next?"                          │
│  "How do I export this?"                       │
│                                                  │
└─────────────────────────────────────────────────┘
```

---

## 🎨 Color & Animation Reference

### **State Colors**
```
Idle/Ready:        #00ff00 (neon green)
Generating:        #FFD700 (animated yellow)
Sending:           #FFA500 (animated orange)
Complete/Success:  #00ff00 (green flash → white)
Error/Offline:     #FF1744 (red)
Inactive:          #666666 (gray)
```

### **Animations**
```
Spinner: Rotation 360° over 1 second, continuous
Progress bar: Smooth fill left-to-right
Status flash: 50ms green → 200ms white, repeat 3x
Slide panel: 300ms ease-out from right
Toast notification: Fade in 200ms, stay 3s, fade out 200ms
```

---

## 📋 Implementation Checklist

| Element | Status | Notes |
|---------|--------|-------|
| **Ask Claude Button** | 📋 Design | Prominent, always visible |
| **Side Panel** | 📋 Design | Slide in from right |
| **Status Bar** | 📋 Design | Real-time updates |
| **Status Indicators** | 📋 Design | Hardware + Claude state |
| **Command Input** | 📋 Design | Text box + submit button |
| **Response Display** | 📋 Design | Formatted Claude responses |
| **Progress Bar** | 📋 Design | Animated during generation |
| **Error Handling** | 📋 Design | Clear error messages |
| **Mobile Layout** | 📋 Design | Responsive design |
| **Animations** | 📋 Design | Smooth transitions |

---

## 🎓 Design Principles Applied

```
1. CLARITY
   - User always knows what Claude is doing
   - Status updates in real-time
   - Clear success/error states

2. CONTROL
   - User can stop any operation
   - User can modify or regenerate
   - User always approves before sending

3. FEEDBACK
   - Visual progress indicators
   - Status messages from Claude
   - Clear confirmation of actions

4. EFFICIENCY
   - One-command pattern generation
   - Batch operations (5 patterns)
   - Interactive refinement (modify without regenerate)

5. ACCESSIBILITY
   - Large touch targets on mobile
   - Clear text contrast
   - Keyboard shortcuts where possible
```

---

## 🚀 Next Steps

1. **Refine these mockups** with design team
2. **Create Figma/Adobe prototypes** from mockups
3. **User test interactions** (5-10 users)
4. **Adjust based on feedback**
5. **Implement in Phase 5**

---

## 📌 Summary

**Mockups created for:**
- ✅ Ask Claude button placement
- ✅ Claude control panel (open/closed)
- ✅ Status updates and progress
- ✅ Batch generation flow
- ✅ Interactive refinement
- ✅ Learning/teaching mode
- ✅ Error handling
- ✅ Mobile responsive design
- ✅ Status indicators
- ✅ Interaction flows
- ✅ Command examples
- ✅ Color/animation reference

**All mockups follow** existing Maschine app design system and maintain visual consistency.

**Ready for:** Figma prototype, user testing, implementation planning

---

**These mockups are ready to show stakeholders and users.** 🎨✅
