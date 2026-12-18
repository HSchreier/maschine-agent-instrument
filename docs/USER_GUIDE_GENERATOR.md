# User Guide: Pattern Generator
**Maschine Agent Instrument v0.2.0+**

---

## Overview

The Pattern Generator creates unique drum patterns in real-time. You control the vibe with Style, Tempo, Template, and Bass Synth options—then fine-tune with the mixer.

---

## Getting Started

### Launch the App

1. **Click** the MAI icon on your desktop
2. **Wait** for the window to open (2-3 seconds)
3. **See** the Generator page with controls on the left

### Your First Pattern

1. **Style** — Choose the genre (Techno, House, Minimal, DNB, etc.)
2. **Tempo** — Pick the BPM (90-300)
3. **Template** — Pick the vibe (Standard, Minimal, Hip-Hop, Ambient, Experimental)
4. **Bass Synth** — Choose the bass character (Electric, Acoustic, Synth, Wavetable)
5. **Seed** — Type a name for your pattern (e.g., "my-beat", "techno-groove")
6. **Click Generate** (or press **Cmd+G**)

**Result:** An 8×16 grid appears with colored dots. Each dot = a sound hit at that moment. The mixer shows 8 channels with their volumes.

---

## Understanding the Controls

### Style
The main genre/mood. Changes the overall character of patterns.

| Style | Vibe | Best For |
|-------|------|----------|
| **Techno** | Hypnotic, repetitive | Dancefloor, 128+ BPM |
| **House** | Funky, groovy | DJ sets, 110-130 BPM |
| **Tech House** | Blend of both | Peak time, evolving sets |
| **Minimal** | Sparse, rhythmic | Deep, meditative sets |
| **DNB** | Fast, complex | Breaks, 170+ BPM |

### Tempo
Beats per minute (BPM). The speed of the pattern.

- **90-110 BPM** — Slow, chill (Ambient, Downtempo)
- **120-130 BPM** — Standard dance tempo (House)
- **128-140 BPM** — High energy (Techno)
- **170+ BPM** — Fast (Drum & Bass)

### Template
Pre-set drum arrangements that define the character.

| Template | Effect | Use When |
|----------|--------|----------|
| **Standard** | Balanced kick/snare/hats | You want a typical beat |
| **Minimal** | Fewer hits, more space | You want a sparse vibe |
| **Hip-Hop** | Syncopated, groove-heavy | You're making rap beats |
| **Ambient** | Sparse, evolving textures | You want experimental sounds |
| **Experimental** | Unexpected patterns | You want to be surprised |

### Bass Synth
The character of the bass (lowest drum sound).

| Synth | Sound | Feel |
|-------|-------|------|
| **Electric** | Punchy, clean | Professional, modern |
| **Acoustic** | Warm, natural | Organic, acoustic vibes |
| **Synth** | Digital, bright | Futuristic, electronic |
| **Wavetable** | Rich, thick | Deep, powerful bass |

### Seed
A unique name that **locks the pattern**. Same seed + same settings = identical pattern every time.

```
Seed: "my-beat"
Style: Techno, Tempo: 128
↓
Generate → Pattern A

(Next day)
Seed: "my-beat"
Style: Techno, Tempo: 128
↓
Generate → Pattern A (identical!)
```

**Use seeds for:**
- Saving favorite patterns (write down the seed)
- Sharing patterns with friends
- Recreating patterns later

---

## The Grid & Mixer

### 8×16 Grid

```
Ch1 (Kick)      ● ◯ ◯ ◯ ● ◯ ◯ ◯
Ch2 (Snare)     ◯ ◯ ● ◯ ◯ ◯ ● ◯
Ch3 (Clap)      ◯ ◯ ◯ ◯ ◯ ◯ ◯ ◯
...             ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓
                Step 1-16 (measure)
```

- **Rows** = 8 drum channels (Kick, Snare, Clap, Tom, Perc, Hat Closed, Hat Open, Bass)
- **Columns** = 16 steps (beats)
- **●** (colored dot) = Sound plays
- **◯** (empty) = Silent

### 8-Channel Mixer

Right side shows each channel with a slider (0-100%).

| Channel | Sound | Typical Role |
|---------|-------|--------------|
| **1 Kick** | Bass drum | Keeps the pulse |
| **2 Snare** | Crack, snap | Backbeat (hit on 2 & 4) |
| **3 Clap** | Clap sound | Variation on backbeat |
| **4 Tom** | Pitched drum | Fills, transitions |
| **5 Perc** | Percussion hit | High-end texture |
| **6 Hat C** | Closed hi-hat | Steady hi-hat pattern |
| **7 Hat O** | Open hi-hat | Crashes, accents |
| **8 Bass** | Deep bass | Low-end weight |

**To adjust:** Drag the slider left (quieter) or right (louder).

---

## Generating Patterns

### Generate a New Pattern

1. **Change settings** (Style, Tempo, Template, Bass Synth, Seed)
2. **Click Generate** or press **Cmd+G**
3. **Wait** ~1 second
4. **See** the grid update with new pattern

### Generate Different Variations

**Same seed, same settings = same pattern.**

To get variations:
- **Change the seed** (e.g., "my-beat" → "my-beat-v2")
- **Or Change a setting** (e.g., Tempo 128 → 130)
- **Then Generate**

### Undo (Get Back Your Last Pattern)

Clicked Generate by accident? Don't worry.

1. **Click Undo** or press **Cmd+Z**
2. **Previous pattern restores** instantly
3. **Repeat** up to 5 times to go back further

**Note:** Undo clears when you close the app.

### Re-Roll (Regenerate with Same Seed)

Want a similar pattern to what you just made?

1. **Click Re-Roll** or press **Cmd+R**
2. **Pattern regenerates** with same seed + settings
3. **Result:** Slightly different arrangement, same vibe

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| **Cmd+G** | Generate pattern |
| **Cmd+Z** | Undo (restore previous) |
| **Cmd+R** | Re-Roll (regenerate) |

**On Windows:** Replace `Cmd` with `Ctrl`

---

## Mixer Techniques

### Muting a Channel

Drag slider to **0%**. The channel goes silent in the pattern.

```
Kick at 100% → Loud punch
Kick at 0% → Silent (muted)
```

### Accentuating

Boost a channel to **100%** to emphasize it.

```
Snare at 50% → Subtle
Snare at 100% → Prominent
```

### Balancing

Each channel at **50%** = Even mix. Adjust to taste.

**Pro Tip:** Start with all at 50%, then adjust individual channels to your taste.

### Reset All Channels

Press **Reset** to return all sliders to 50%.

---

## Workflow Tips

### Workflow 1: Explore a Genre

```
1. Pick Style: Techno
2. Pick Tempo: 128
3. Try different Templates (Standard → Minimal → Experimental)
4. Each Generate shows different arrangments
5. Find one you like
6. Adjust mixer to taste
```

### Workflow 2: Lock a Vibe

```
1. Generate a pattern you like
2. Write down the Seed (e.g., "techno-groove")
3. Write down: Style, Tempo, Template, Bass Synth
4. Later, recreate it:
   - Type same Seed
   - Select same settings
   - Click Generate → Identical pattern
```

### Workflow 3: Variations on a Theme

```
1. Generate pattern A (Seed: "my-beat", Techno, 128, Standard)
2. Write down seed
3. Click Re-Roll 3 times → Get variations A1, A2, A3
4. Try different Templates:
   - Change Template to Minimal → Generate → Different vibe
   - Change Template to Hip-Hop → Generate → Different feel
```

### Workflow 4: Fine-Tune in Mixer

```
1. Generate pattern
2. Listen to it
3. Kick too loud? Drag Kick slider down
4. Snare too quiet? Drag Snare slider up
5. Click Generate again when happy
```

---

## FAQ

### Q: Why does the same seed give different patterns?
**A:** Only if you changed Style, Tempo, Template, or Bass Synth. Keep those the same for identical patterns.

### Q: Can I export the pattern to my Maschine?
**A:** Yes! On the left panel, you'll see a "Send to Maschine" button (after you connect your device). Click to transfer the pattern.

### Q: What's the difference between Template and Bass Synth?
- **Template** = How the drums are arranged (which hits on which steps)
- **Bass Synth** = What the bass drum *sounds* like (punchy vs warm vs bright)

### Q: Can I undo more than 5 times?
**A:** Currently, history stores the last 5 patterns. We may increase this in future versions.

### Q: Do my settings get saved?
**A:** Yes! Template, Bass Synth, and history are saved. When you reopen the app, you're back where you left off.

### Q: What if I make a mistake in the mixer?
**A:** Click the **Reset** button to return all sliders to 50%.

### Q: Can I use keyboard shortcuts while typing the seed?
**A:** Yes! **Cmd+G** works even in the seed field. **Cmd+Z** and **Cmd+R** are skipped while typing (to avoid interfering with normal text editing).

---

## Troubleshooting

### Generate button is disabled
- **Check:** Did you enter a Seed? (required)
- **Fix:** Type a seed name and try again

### Undo button is disabled
- **Check:** No previous patterns yet
- **Fix:** Generate a pattern first, then you can undo

### Keyboard shortcuts not working
- **Check:** Are you on the Generator page? (They only work there)
- **Check:** On Windows? Use **Ctrl** instead of **Cmd**
- **Fix:** Make sure the app window is focused (click it)

### Mixer values reset randomly
- **Check:** Reloading the page? (That resets the app)
- **Fix:** Keep the app open to preserve your mixer settings

### Pattern looks same every time
- **Check:** Is the Seed the same? (It should be!)
- **Fix:** Change the Seed or change a setting (Style, Tempo, Template, Bass Synth)

---

## Next Steps

1. **Generate a few patterns** and get familiar with the controls
2. **Explore different Templates** to hear how they change the vibe
3. **Experiment with Bass Synth** to find your favorite sound
4. **Fine-tune in the mixer** to get the balance you want
5. **Write down seeds** of patterns you love

---

## Support

Questions or issues? Contact: **helmut@privatefunction.net**

**Version:** 0.2.0  
**Last Updated:** December 18, 2026
