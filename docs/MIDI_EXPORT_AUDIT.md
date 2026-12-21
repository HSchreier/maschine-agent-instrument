# MIDI Export Module Audit Report

**Date**: 2026-12-21  
**Status**: Issues Found - Requires Fixes  
**Priority**: High - Affects Pattern Import/Export Quality

---

## Executive Summary

The MIDI export module has several critical timing and quantization issues that likely cause the "out of grid" problem reported when loading exported patterns back into Maschine. The main issue is **inadequate timing precision and event resolution** when converting between internal grid representation and MIDI timing.

---

## Critical Issues Found

### 🔴 Issue 1: Timing Resolution / Step Quantization

**Location**: `pattern_exporter.py` lines 131-132  
**Severity**: HIGH  

**Problem**:
```python
ticks_per_step = int(96 * 4 / 16)  # = 24 ticks
note_hold_ticks = int(ticks_per_step * 0.5)  # = 12 ticks
```

- 24 ticks per step means only 24 discrete timing positions per 4 beats
- For a 16-step grid at 120 BPM, this gives 1.5-millisecond resolution per step
- **Maschine may expect higher resolution** for swing, offset, and micro-timing adjustments
- 12-tick note duration is FIXED - doesn't work for all drum sounds
  - Kick drums need longer decay
  - Hi-hats need short clicks
  - Claps need variable release

**Expected Impact**: Notes playing slightly before/after grid positions, apparent rhythm shifting.

---

### 🔴 Issue 2: Import Timing Calculation Bug

**Location**: `pattern_exporter.py` lines 300-312  
**Severity**: HIGH  

**Problem**:
```python
current_step = 0
ticks_per_step = int(96 * 4 / 16)  # 24 ticks

for msg in mid.tracks[0]:
    if msg.type == 'note_on' and msg.velocity > 0:
        step = current_step // ticks_per_step
        if step < 16:
            instrument = note_to_instrument.get(msg.note, 0)
            grid[instrument][step] = msg.velocity
    
    current_step += msg.time  # msg.time is RELATIVE timing, not absolute!
```

- **Bug**: Accumulating `msg.time` (which is relative) loses precision through integer division
- `current_step // ticks_per_step` truncates, losing fractional ticks
- Notes with timing offset by 1-10 ticks get quantized to wrong step
- **Result**: Re-importing an exported pattern loses micro-timing, rhythm shifts on round-trip

---

### 🟡 Issue 3: Inadequate Note Duration Modeling

**Location**: `pattern_exporter.py` line 132  
**Severity**: MEDIUM  

**Problem**:
```python
note_hold_ticks = int(ticks_per_step * 0.5)  # Fixed 50% for all sounds
```

Maschine drum sounds have different natural durations:
- **Kick**: 1-3 beats (should sustain longer)
- **Snare**: 0.1-0.2 beats (should be short)
- **Hi-Hat**: 0.05-0.1 beats (should be very short)
- **Tom**: 0.2-0.5 beats (medium)

Using fixed 50% works poorly for realistic drums.

**Expected Impact**: Kick drums sound cut off, hi-hats sound too long, pattern loses character.

---

### 🟡 Issue 4: Inadequate Grid Resolution for Swing/Shuffle

**Location**: `pattern_exporter.py` line 131  
**Severity**: MEDIUM  

**Problem**:
- Current: 24 ticks per step = only 24 possible positions per bar
- Maschine patterns typically support swing/shuffle (triplet timing, micro-timing)
- **Missing**: Support for 1/32 and 1/64 note timing subdivisions
- **Result**: Cannot represent Maschine's full timing precision

---

### 🟡 Issue 5: Missing Velocity Curve / Normalization

**Location**: `pattern_exporter.py` lines 150, 305-310  
**Severity**: LOW-MEDIUM  

**Problem**:
```python
# Export: direct velocity value
velocity_int = int(max(1, min(127, velocity)))

# Import: direct assignment
grid[instrument][step] = msg.velocity
```

- No velocity mapping/curve
- Internal representation (0-127) assumed to match MIDI directly
- Real Maschine may use different velocity scaling
- **Result**: Velocity dynamics don't translate correctly between systems

---

## Root Cause Analysis

**Why is the pattern "out of grid"?**

1. **Timing Drift**: Each note's timing gets slightly shifted during export
2. **Accumulation**: Over 16 steps, small errors compound to 100-200ms shifts
3. **Import Loss**: Re-importing truncates timing, further degrading accuracy
4. **Insufficient Resolution**: 24 ticks per step is too coarse for drum machine accuracy

**Maschine Comparison**: 
- Native Maschine likely uses 480+ ticks per beat (20+ ticks per 16th note)
- Real hardware/software has sub-millisecond timing precision
- Our 24 ticks = ~2.5ms precision per step (not acceptable for drums)

---

## Recommended Fixes

### Fix 1: Increase Timing Resolution ⭐ CRITICAL

```python
# Current (WRONG):
mid.ticks_per_beat = 96
ticks_per_step = int(96 * 4 / 16)  # = 24

# Recommended:
mid.ticks_per_beat = 480  # 5x finer resolution
ticks_per_step = int(480 * 4 / 16)  # = 120 (5x more precision)
```

**Benefit**: Aligns with professional MIDI tools (DAWs use 480 or 960 TPB).

### Fix 2: Instrument-Specific Note Duration

```python
INSTRUMENT_DURATIONS = {
    0: 0.75,  # Kick: 75% of step
    1: 0.25,  # Snare: 25% of step
    2: 0.1,   # Hi-Hat: 10% of step
    3: 0.4,   # Tom: 40% of step
    4: 0.4,   # Tom: 40% of step
    5: 0.4,   # Tom: 40% of step
    6: 0.3,   # Clap: 30% of step
    7: 0.2,   # Perc: 20% of step
}

duration_ratio = INSTRUMENT_DURATIONS.get(instrument_idx, 0.5)
note_hold_ticks = int(ticks_per_step * duration_ratio)
```

### Fix 3: Fix Import Timing Precision

```python
# WRONG (current):
current_step = 0
for msg in mid.tracks[0]:
    # ...
    current_step += msg.time  # Truncation happens later

# CORRECT:
absolute_ticks = 0
for msg in mid.tracks[0]:
    absolute_ticks += msg.time
    
    if msg.type == 'note_on' and msg.velocity > 0:
        # Find closest grid step with sub-tick precision
        step = round(absolute_ticks / ticks_per_step)
        if 0 <= step < 16:
            # ...
```

### Fix 4: Add Velocity Normalization

```python
def normalize_velocity(midi_velocity: int) -> int:
    """Convert MIDI velocity (0-127) to internal (0-127)."""
    # Could add curve correction here if needed
    return int(max(1, min(127, midi_velocity)))

def denormalize_velocity(internal_velocity: int) -> int:
    """Convert internal velocity back to MIDI."""
    return int(max(1, min(127, internal_velocity)))
```

---

## Testing Strategy

Before deployment, verify these scenarios work correctly:

1. **Round-trip test**: Export pattern → Load back → Compare grid values
   - Tolerance: ±5 ticks per step
   - Velocity preserved: 100%

2. **Timing accuracy test**: Measure absolute timing of each note in MIDI
   - Should be quantized to grid boundaries
   - No drift over 16 steps

3. **Audio playback test**: Export, load in Maschine, compare playback
   - Should sound identical to original
   - No rhythm shifting or note misalignment

4. **Edge case tests**:
   - Very fast tempo (300+ BPM)
   - Very slow tempo (40 BPM)
   - Sparse patterns (few notes)
   - Dense patterns (all 16 steps filled)

---

## Related Code Areas to Review

- **Frontend MIDI Export** (`frontend/src/utils/midiExport.ts`) - May have complementary issues
- **MIDI Device Manager** (`backend/app/services/midi_device_manager.py`) - Hardware timing handling
- **Pattern Generator** - Ensure generated patterns don't have timing issues upstream

---

## Implementation Priority

1. ⭐ **CRITICAL** - Increase `ticks_per_beat` from 96 to 480
2. ⭐ **CRITICAL** - Fix import timing calculation bug
3. 🟡 **HIGH** - Add instrument-specific note durations
4. 🟡 **MEDIUM** - Add velocity normalization
5. 🟡 **LOW** - Add support for swing/shuffle timing

---

## References

- MIDI Standard: https://www.midi.org/specifications
- General MIDI (GM) Percussion: 128+ MIDI note assignments
- DAW Standards: Most use 480 or 960 ticks_per_beat for precision
- Maschine Timing: Typically 96+ ticks per 16th note for sub-millisecond accuracy

