# Maschine Agent Instrument: Library & Complete Workflow

**How to browse, select, and work with Maschine expansions (libraries) in the app.**

---

## The Complete Workflow (5 Steps)

```
Step 1: Browse Library          (App: See all 114 expansions)
           ↓
Step 2: Select Expansion        (Hardware: Choose in Maschine)
           ↓
Step 3: Generate Pattern        (App: Create drum pattern)
           ↓
Step 4: Preview in Player       (App: Hear it with Web Audio)
           ↓
Step 5: Send to Maschine        (App: Deliver MIDI pattern)
           ↓
Step 6: Play on Hardware        (Hardware: Use expansion sounds)
```

---

## **Part 1: Understanding Expansions (Libraries)**

### What is an Expansion?

An **expansion** (also called a "library" or "sound pack") is a bundle of:
- **Drum sounds** (kick, snare, hi-hat, etc.)
- **Grooves** and patterns
- **Effects** and processing presets
- **Categorization** (genre, mood)

### Maschine has 114+ Expansions

The app gives you a **browser** to explore all available Maschine expansions, organized by:
- **Genre**: Techno, House, Hip-Hop, Ambient, etc.
- **Status**: Installed, Owned, Available for purchase
- **Sound library**: Number of sounds, demos, file size

### Why Expansions Matter

When you send a MIDI pattern to Maschine, **the pattern itself has no sounds**. It's just MIDI note data:
```
Pad 1 (note 36) on at step 1
Pad 1 (note 36) off at step 1.5
Pad 2 (note 38) on at step 3
...
```

**Maschine gets its sounds from the expansion you've selected.** Different expansions = different drum sounds for the same pattern.

---

## **Part 2: Browsing Expansions in the App**

### Launch the Expansion Browser

1. Click **[🎵 Libraries]** tab in the left sidebar
2. You'll see a grid of expansion cards (114 total)

### What You See on Each Card

```
┌─────────────────────────────────┐
│  [EXPANSION IMAGE or 🎛️ icon] ♥  │  ← Click heart to favorite
├─────────────────────────────────┤
│ Deep Techno Sounds              │
│ Dark, hypnotic kicks and basses  │  ← Expansion name & description
│                                 │
│ 📦 2.5 GB  🔊 240  🎧 12       │  ← Size, sound count, demos
│                                 │
│ Genres: [Techno] [Minimal]      │  ← Genre tags
│                                 │
│ [✅ Installed]                  │  ← Install status
└─────────────────────────────────┘
```

### Finding Expansions

**Search by name:**
1. Type in the search box: "Techno", "House", "Deep", etc.
2. Results filter in real-time

**Filter by genre:**
1. Click genre buttons: "All", "Techno", "House", "Ambient", etc.
2. Only expansions in that genre appear

**Find favorites:**
1. Click ♥ heart on any expansion to favorite it
2. Favorites are saved locally (on your computer)

**Check installation status:**
- **✅ Installed** - Available on your Maschine
- **📦 Owned** - Purchased but not downloaded
- **🛒 Available** - For sale (buy from Native Instruments)

---

## **Part 3: Connecting Library to Pattern Generation**

### The Key Step: Manual Expansion Selection

**This is crucial:** The app CANNOT select expansions for you. Here's why:

```
Maschine MIDI Specification:
- Note messages (what note to play) ✅ App CAN send
- CC messages (continuous control) ✅ App CAN send
- Bank/Program select (load expansion) ❌ App CANNOT send
                                        (not in MIDI spec for Maschine)
```

**You must manually select the expansion in Maschine hardware.**

### How to Connect Library to Pattern

**Workflow:**

1. **In the App:**
   - Click [🎵 Libraries] tab
   - Browse and find the expansion you want
   - **Note the expansion name** (e.g., "Deep Techno")

2. **On Maschine Hardware:**
   - Press [Browse] button
   - Navigate to Expansions/Libraries
   - Find and select "Deep Techno"
   - Confirm it's loaded (you'll see it on display)

3. **Back in the App:**
   - Click [Generator] tab
   - Select style (e.g., Techno, House, Minimal)
   - Set tempo (e.g., 120 BPM)
   - Click [Generate]
   - You'll see an 8×16 grid with the pattern

4. **Preview (Optional but Recommended):**
   - Click [▶ Play]
   - Hear the pattern with built-in Web Audio synthesis
   - Use [🔁 Loop] to repeat while deciding

5. **Send to Maschine:**
   - Click [Send to Maschine]
   - App sends MIDI pattern to hardware
   - Maschine plays pattern with **the sounds from the selected expansion**

---

## **Part 4: Putting It All Together**

### Real Example: "Techno Groove"

```
1. LIBRARY SELECTION (App)
   └─ Open Libraries tab
   └─ Search for "Techno"
   └─ Find "Classic Techno Sounds"
   └─ Note: It's marked [✅ Installed]

2. HARDWARE SELECTION (Maschine)
   └─ Press [Browse] on hardware
   └─ Navigate: Expansions → Producer → Classic Techno Sounds
   └─ Select and confirm
   └─ Display shows: "Classic Techno Sounds" loaded

3. PATTERN GENERATION (App)
   └─ Open Generator tab
   └─ Style: Techno
   └─ Tempo: 128 BPM
   └─ Click [Generate]
   └─ See 8×16 grid with kick pattern

4. PREVIEW (App)
   └─ Click [▶ Play]
   └─ Hear pattern with Web Audio preview
   └─ BPM matches 128
   └─ Pattern sounds good!

5. SEND TO MASCHINE (App)
   └─ Hardware status shows: ✅ Connected
   └─ Click [Send to Maschine]
   └─ Toast: "✅ Pattern sent successfully!"

6. PLAY ON HARDWARE (Maschine)
   └─ Maschine receives MIDI notes
   └─ Plays with "Classic Techno Sounds" expansion
   └─ You hear the groove you created!
```

---

## **Part 5: What Each Expansion Contains**

### Sound Types in Expansions

Each expansion typically includes:

| Sound Type | MIDI Pad | Example Sounds |
|---|---|---|
| **Kick** | 1 (Note 36) | Deep, Punchy, Sub |
| **Snare** | 2 (Note 38) | Tight, Crisp, Electronic |
| **Hi-Hat Closed** | 3 (Note 42) | Metallic, Open, Muted |
| **Rim/Cowbell** | 4 (Note 46) | Clap, Knock, Cowbell |
| **Tom/Mid** | 5 (Note 43) | High Tom, Mid, Low |
| **Tom/Open** | 6 (Note 45) | Open Tom, Perc Hit |
| **Tom/Low** | 7 (Note 41) | Low Tom, Floor |
| **Bass/Percussion** | 8 (Note 49) | Bass, Perc, Ride |

**The app generates MIDI notes to these 8 pads, and Maschine plays whatever sounds are in the selected expansion.**

---

## **Part 6: Why This Design?**

### "Why Can't the App Just Load Expansions?"

**Hardware Limitation:**
Maschine doesn't have a MIDI API for loading expansions. The hardware only understands:
- MIDI note messages (Note On/Off)
- Control Change messages (CC)
- Program Change messages (limited use)

**Expansion loading** is a **function of the hardware GUI**, not MIDI.

### This is Actually a Feature

You get:
- ✅ **Flexibility**: Choose any expansion you own
- ✅ **Control**: You see ALL 114 expansions in the browser
- ✅ **Transparency**: No surprises about which sounds will play
- ✅ **Speed**: One-click selection on hardware takes 2 seconds

---

## **Part 7: Troubleshooting the Workflow**

### "I Selected an Expansion but Pattern Sounds Wrong"

1. ✅ Verify on Maschine display the expansion is loaded
2. ✅ Check if it's the right expansion (sometimes look similar)
3. ✅ Try a different expansion to test
4. ✅ Restart Maschine and try again

### "Pattern Sends but Nothing Plays"

1. ✅ Check status bar: Is Maschine showing [✅ Connected]?
2. ✅ Verify an expansion is selected in Maschine browser
3. ✅ Check Maschine MIDI input is on Channel 1
4. ✅ Try clicking [Send to Maschine] again

### "I Want to Try a Different Expansion"

1. ✅ Go to Libraries in app (note the new expansion)
2. ✅ Select it on Maschine hardware
3. ✅ Click [Send to Maschine] again with the same pattern
4. ✅ Maschine now plays pattern with new sounds!

### "I Don't Know Which Expansion to Choose"

1. ✅ Click [🎵 Libraries] in app
2. ✅ Filter by genre matching your pattern style
3. ✅ Check status: [✅ Installed] = already on your Maschine
4. ✅ Read the description for genre hints

---

## **Part 8: Expansion Status Explained**

### ✅ Installed
- **What it means**: Expansion is on your Maschine hardware
- **What you can do**: Select it and use it immediately
- **Action required**: None

### 📦 Owned
- **What it means**: You purchased it but haven't downloaded
- **What you can do**: Download from Native Access app
- **Action required**: Use Native Access to install to Maschine

### 🛒 Available
- **What it means**: For sale but you don't own it
- **What you can do**: Visit Native Instruments store to purchase
- **Action required**: Buy from Native Instruments

---

## **Part 9: Tips for Getting the Most Out of Libraries**

### Tip 1: Favorite Your Preferred Expansions
Click the ♥ heart on expansions you use often. They're saved locally.

### Tip 2: Explore Genre Matching
- **Generating Techno pattern?** → Browse Techno/Minimal expansions
- **Generating House pattern?** → Browse House/Dub expansions
- **Generating Drum & Bass?** → Browse Breakbeats/Jungle expansions

### Tip 3: Try Same Pattern with Different Expansions
1. Generate a pattern
2. Send to Maschine
3. Select a different expansion in Maschine
4. Click [Send to Maschine] again
5. Same pattern, completely different vibe!

### Tip 4: Check Sound Counts
Looking for a specific drum sound? Check the expansion card:
- **High sound count** (200+) = Lots of variations
- **Low sound count** (50-100) = Curated, focused selection

### Tip 5: Read the Description
Expansion descriptions tell you the vibe:
- "Dark, hypnotic" → Techno
- "Upbeat, 4-on-floor" → House
- "Sparse, industrial" → Minimal

---

## **Quick Reference: Full Workflow Chain**

```
START HERE
    ↓
[1] Open App
    ↓
[2] Click Libraries → Browse 114 expansions
    ↓
[3] Find one you like (e.g., "Deep Techno")
    ↓
[4] On Maschine Hardware: Select that expansion
    ↓
[5] In App, click Generator
    ↓
[6] Choose style (Techno, House, etc.)
    ↓
[7] Set tempo (120 BPM, etc.)
    ↓
[8] Click Generate
    ↓
[9] See 8×16 drum grid
    ↓
[10] Click Play → Preview with Web Audio
    ↓
[11] Like it? Click Send to Maschine
    ↓
[12] Maschine receives pattern + plays with selected expansion sounds
    ↓
✅ DONE! Your pattern plays with professional Maschine sounds
```

---

## **FAQ: Library & Workflow**

### Q: Can I use patterns from one expansion with a different expansion?
**A:** Yes! The pattern is just MIDI data (8 drums × 16 steps). Send the same pattern while different expansions are selected to try different sounds.

### Q: What if I have fewer than 114 expansions installed?
**A:** The app shows all 114, but you can only use ones marked [✅ Installed]. Others show [📦 Owned] or [🛒 Available].

### Q: Can I export patterns so expansions don't matter?
**A:** Yes! Export as MIDI file and import to any DAW. The DAW will play with whatever sounds you map to those MIDI notes.

### Q: Do I need to restart the app to see newly installed expansions?
**A:** Restart the app to refresh the expansion list. The app checks every time you launch.

### Q: Can I filter expansions by multiple genres at once?
**A:** Currently no, but you can search. E.g., search "dark" to find dark-sounding expansions across genres.

---

## **Next Steps**

- **[Getting Started Guide](GETTING_STARTED_MASCHINE.md)** - Step-by-step first run
- **[Troubleshooting](TROUBLESHOOTING.md)** - Common issues
- **[Hardware UX Design](HARDWARE_UX_DESIGN.md)** - Deep dive on hardware workflow
- **[Architecture](ARCHITECTURE.md)** - How the system works internally

---

**Happy pattern making with Maschine expansions! 🎵**
