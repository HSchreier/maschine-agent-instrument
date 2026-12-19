# Getting Started with Maschine Agent Instrument

**A step-by-step guide to generate, preview, and play patterns on Maschine hardware.**

---

## Quick Overview (2 minutes)

```
1. Generate pattern      (Choose style, tempo)
2. Preview in app        (Play button → hear it immediately)
3. Select expansion      (In Maschine - manual step!)
4. Send to Maschine      (Click "Send to Maschine")
5. Play                  (Maschine plays your pattern)
```

**That's it!** No complex setup needed.

---

## Step-by-Step Workflow

### **Step 1: Generate a Pattern**

1. Launch **Maschine Agent Instrument**
2. In the left panel, select:
   - **Style**: Techno, House, Tech House, Minimal, or D&B
   - **Tempo**: 60–300 BPM (default 120)
3. Click **[Generate]**
4. Wait 1–2 seconds
5. You'll see a **16-step drum grid** (8 instruments × 16 steps)

### **Step 2: Preview in the Player** ⭐

**New Feature!** You can now preview patterns locally without hardware:

1. Below the grid, you'll see **player controls**:
   ```
   [▶ Play] [⏹ Stop] [⏸ Pause] [🔁 Loop]  BPM: 120
   ```

2. Click **[▶ Play]** to hear the pattern
   - Uses **MIDI instruments** (kick, snare, hihat, etc.)
   - Shows **progress bar** with current step
   - You can hear exactly what the pattern sounds like

3. Use player controls:
   - **Loop**: Repeats the pattern
   - **BPM buttons**: Adjust tempo on the fly
   - **Pause/Resume**: Stop and restart

4. **This helps you decide if you like the pattern before sending to hardware**

### **Step 3: Choose Your Action**

You have multiple options:

#### **Option A: Send to Maschine Hardware** (Requires USB connection)

1. **Plug in Maschine via USB**
   - App automatically detects it (5 seconds)
   - You'll see: ✅ **"Maschine Connected"** at top of app

2. **Important:** Select expansion **IN MASCHINE FIRST**
   - On your Maschine hardware, navigate to Browser
   - Choose your expansion (e.g., "Deep Techno", "House Grooves")
   - Confirm it's loaded

3. Click **[Send to Maschine]**
   - App sends MIDI pattern to hardware
   - Maschine plays pattern on selected expansion
   - Toast notification: ✅ "Pattern sent successfully!"

4. **Play** on your Maschine pads or sequence buttons

#### **Option B: Export Pattern** (For use elsewhere)

1. Click **[Export Pattern ▼]** menu
2. Choose format:
   - **Export as JSON** - Import into other tools
   - **Export as MIDI** - Open in DAW (Pro Tools, Ableton, Logic)
   - **Copy to Clipboard** - Paste pattern data anywhere

#### **Option C: Keep Playing Locally**

Just keep clicking [Play] in the app preview!
- Perfect for exploring sounds
- No hardware needed
- Fully functional drum machine

---

## Troubleshooting

### **Device Not Detected**

**Problem:** "⭕ No Maschine Found"

**Solutions:**
1. Check USB cable is plugged in firmly
2. Restart Maschine hardware
3. Restart the app
4. Try different USB port
5. Check that Maschine is not in sleep mode

### **Pattern Not Playing**

**Problem:** Click "Send to Maschine" but nothing happens

**Solutions:**
1. ✅ **Verify expansion selected** - Check Maschine browser shows an expansion loaded
2. ✅ **Check MIDI channel** - Default is Channel 1. Verify Maschine's MIDI input is on Channel 1
3. ✅ **Restart Maschine** - Sometimes helps
4. ✅ **Try again** - Click "Send to Maschine" button once more

### **Wrong Sounds Playing**

**Problem:** Pattern plays but sounds weird/incorrect

**Solutions:**
1. Verify the expansion you selected has the sounds you expect
2. Try a different expansion
3. Check Maschine's audio output is enabled
4. Verify Maschine pads are not in a weird state (try pressing pad 1)

### **Pattern Preview Not Working**

**Problem:** Click [Play] but hear nothing

**Solutions:**
1. Check your computer's audio output is enabled
2. Volume slider on computer is not muted
3. Try refreshing the app
4. Try generating a new pattern

### **MIDI Latency (Audio Late)**

**Problem:** Pattern sounds delayed

**Information:**
- Maschine has ~26-30ms inherent MIDI latency (hardware limitation)
- This is normal and expected
- You can configure MIDI offset in Maschine settings if desired

---

## Common Questions

### **Q: Do I need Maschine hardware?**

**A:** No! The app works perfectly standalone:
- Generate patterns ✅
- Preview with player ✅
- Export patterns ✅
- **Only hardware sending requires Maschine USB**

### **Q: What if I don't have an expansion selected?**

**A:** The app will still send the pattern, but Maschine won't have sounds to play. You MUST select an expansion in Maschine first.

### **Q: Can the app select expansions for me?**

**A:** No. Expansion selection must be done manually in Maschine GUI. This is a hardware limitation (no MIDI API for expansion loading).

### **Q: What patterns can I create?**

**A:** 5 styles, all fully customizable:
- **Techno** - Hypnotic, groove-oriented (120–130 BPM)
- **House** - Upbeat, 4-on-the-floor (120–130 BPM)
- **Tech House** - Hybrid, pocket-driven (120–128 BPM)
- **Minimal** - Stripped down, sparse (90–110 BPM)
- **Drum & Bass** - Fast, breakbeats (170–180 BPM)

### **Q: Can I edit patterns after generating?**

**A:** Currently, you can:
- ✅ Regenerate with different style
- ✅ Adjust BPM in preview
- ✅ Export and edit externally

Grid editing is planned for a future release.

### **Q: What if I want to use the pattern in a DAW?**

**A:** Export as MIDI file:
1. Click **[Export Pattern]**
2. Choose **[Export as MIDI]**
3. Open the .mid file in your DAW
4. Done!

---

## Tips & Tricks

### **Tip 1: Preview Before Sending**
Always click [Play] first to hear the pattern. This prevents sending patterns you don't like to hardware.

### **Tip 2: Loop While Deciding**
Click the [🔁 Loop] button to repeat the pattern while you're deciding if you like it.

### **Tip 3: Adjust Tempo on the Fly**
Use the BPM +/- buttons to try different tempos without regenerating.

### **Tip 4: Export and Iterate**
Export patterns as MIDI, edit in your DAW, and re-import later.

### **Tip 5: Use Project Guides**
After generating, check the **Project Guide** tab to get a 6-step walkthrough specific to your style.

---

## What's Next?

### **For Maschine Users:**
- [Maschine Hardware Integration Guide](docs/HARDWARE_UX_DESIGN.md) - Full hardware workflow
- [Troubleshooting Hardware](TROUBLESHOOTING.md) - Common hardware issues

### **For DAW Users:**
- Export as MIDI and import into your favorite DAW
- [MIDI Export Guide](docs/PHASE_4_REVISED_APPROACH.md) - Detailed export info

### **For Developers:**
- [Architecture](docs/ARCHITECTURE.md) - How the app works internally
- [API Specification](docs/API.md) - REST API endpoints
- [Build Guide](docs/BUILD.md) - Build from source

---

## Need Help?

- **Report a bug:** [GitHub Issues](https://github.com/HSchreier/maschine-agent-instrument/issues)
- **Ask a question:** [GitHub Discussions](https://github.com/HSchreier/maschine-agent-instrument/discussions)
- **View all docs:** [Documentation Index](../README.md#-documentation)

---

Happy pattern making! 🎵
