# Pattern Storage Assessment: MIDI Features Integration

**Date**: 2026-12-21  
**Status**: Assessment Complete - Action Items Identified  
**Impact**: High - Affects save/load, export/import, and pattern reproduction

---

## Current Pattern Storage Structure

### Backend Model (`app/models/pattern.py`)

```python
class Pattern(BaseModel):
    style: Style                    # Enum: techno, house, tech_house, minimal, dnb
    tempo: int                      # BPM: 20-300
    seed: int                       # For deterministic generation
    instruments: list[str]          # Defaults to 8 drum instruments
    grid: list[list[int]]          # 8×16 grid of velocities (0-127)
```

**Current capacity**: ✅ Stores pattern generation parameters only

---

## New MIDI Features Requiring Storage

After implementing MIDI export fixes, these features now need to be persisted:

### 1. ✅ Swing/Shuffle Amount
**Current Status**: Added to export, NOT stored in Pattern model  
**Impact**: Swing is recalculated/lost on save/load

```python
# Export: pattern.get("swing", 0.0)  # Optional, defaults to 0
# Problem: No persistence in database or JSON save
```

**Storage Requirement**: 
- Float field: `swing: float = 0.0`  # Range 0.0-0.5
- Precision needed: 2-3 decimal places (0.0, 0.1, 0.25, 0.33)

---

### 2. ✅ Instrument-Specific Note Durations
**Current Status**: HARDCODED in exporter  
**Impact**: Cannot customize per-instrument sustain

```python
# INSTRUMENT_DURATIONS = [0.75, 0.25, 0.1, 0.4, 0.4, 0.4, 0.3, 0.2]
# Problem: Fixed values, not customizable
```

**Storage Options**:

**Option A**: Store per-pattern preset (simpler)
```python
duration_preset: str = "default"  # "default", "punchy", "sustain", "balanced"
```

**Option B**: Store per-instrument customization (complex)
```python
instrument_durations: list[float] | None = None  # Override defaults if provided
```

**Recommendation**: Option A (presets) for Phase 1, Option B for Phase 2

---

### 3. ✅ Velocity Normalization / Curves
**Current Status**: Implicit normalization only  
**Impact**: No dynamic range adjustment

**Potential additions**:
```python
velocity_curve: str = "linear"  # "linear", "logarithmic", "exponential"
velocity_min: int = 1            # Minimum velocity floor
velocity_max: int = 127          # Maximum velocity ceiling
```

**Storage Requirement**: Optional, for future velocity mapping

---

### 4. ❌ Pattern Metadata (Missing)
**Current Status**: No metadata storage  
**Impact**: Cannot track pattern history, sharing, versioning

**Missing fields**:
```python
name: str = "Untitled"           # Pattern name
description: str = ""            # User notes
created_at: datetime             # Creation timestamp
modified_at: datetime            # Last modified timestamp
version: int = 1                 # Pattern version
tags: list[str] = []            # User tags (techno, 4-on-floor, etc.)
```

---

## Impact Analysis: What Breaks Without Storage?

### Scenario 1: User Exports Pattern with Swing

```
1. User generates pattern with swing=0.25
2. User exports to MIDI ✅ (swing applied correctly)
3. User imports MIDI back ❌ (swing lost - not stored)
4. Pattern plays without swing
```

**Result**: Inconsistent playback between export and re-import

---

### Scenario 2: User Saves Pattern Locally

```
1. User generates pattern with swing=0.25
2. Backend saves to JSON file (swing field NOT in model) ❌
3. User loads pattern later
4. Swing=0 (defaults to 0.0)
```

**Result**: User loses customization

---

### Scenario 3: User Saves to Maschine Hardware

```
1. User generates pattern with swing=0.25
2. Backend sends via MIDI (swing applied) ✅
3. User imports MIDI file from Maschine later
4. Swing information lost (MIDI doesn't encode swing)
```

**Result**: Hardware→Software reimport loses groove

---

## Required Changes by Component

### 1. Backend Model Update

**File**: `backend/app/models/pattern.py`

```python
class DurationPreset(str, Enum):
    DEFAULT = "default"      # Kick: 0.75, Snare: 0.25, etc.
    PUNCHY = "punchy"        # All shorter: 0.5, 0.2, 0.08, etc.
    SUSTAIN = "sustain"      # All longer: 0.9, 0.4, 0.2, etc.
    BALANCED = "balanced"    # Middle ground: 0.65, 0.3, 0.15, etc.

class Pattern(BaseModel):
    style: Style
    tempo: int
    seed: int
    instruments: list[str] = INSTRUMENTS
    grid: list[list[int]] = Field(...)
    
    # NEW FIELDS:
    swing: float = Field(0.0, ge=0.0, le=0.5)              # Swing amount
    duration_preset: DurationPreset = DurationPreset.DEFAULT # Note durations
    name: str = "Untitled"                                  # Pattern name
    created_at: datetime | None = None                      # Creation time
    tags: list[str] = Field(default_factory=list)          # User tags
```

---

### 2. Export/Import Integration

**Current**: `pattern_exporter.py` already supports swing in export

**Missing**: Import from MIDI cannot restore swing (inherent MIDI limitation)

**Solution**: Store swing value SEPARATELY from MIDI file

```python
# When saving pattern to disk:
{
    "pattern": { ... },
    "swing": 0.25,
    "duration_preset": "default",
    "metadata": { ... }
}

# MIDI file contains no swing info (can't be encoded)
```

---

### 3. Database Schema Update

**If using database** (not currently visible):

```sql
ALTER TABLE patterns ADD COLUMN swing FLOAT DEFAULT 0.0;
ALTER TABLE patterns ADD COLUMN duration_preset VARCHAR(32) DEFAULT 'default';
ALTER TABLE patterns ADD COLUMN name VARCHAR(255) DEFAULT 'Untitled';
ALTER TABLE patterns ADD COLUMN created_at TIMESTAMP;
ALTER TABLE patterns ADD COLUMN tags JSON;
```

---

### 4. API Endpoints to Update

**Generate Endpoint**:
```python
# Current: POST /api/generate
{
    "style": "techno",
    "tempo": 120,
    "seed": 42
}

# New: Should accept swing
{
    "style": "techno",
    "tempo": 120,
    "seed": 42,
    "swing": 0.25,                    # Optional
    "duration_preset": "default",     # Optional
    "name": "My Techno Pattern"       # Optional
}
```

**Save Endpoint**:
```python
# Should preserve all pattern fields
POST /api/patterns/save
{
    "pattern": { Pattern with all fields },
    "export_format": "json" | "midi"
}
```

---

## Implementation Roadmap

### Phase 1: Critical (Must Have)
- [ ] Add swing field to Pattern model
- [ ] Add name field to Pattern model
- [ ] Update export/import to handle swing
- [ ] Update tests for new fields

### Phase 2: Important (Should Have)
- [ ] Add duration_preset field
- [ ] Add created_at/modified_at timestamps
- [ ] Add tags field
- [ ] Update API endpoints
- [ ] Add pattern search by tags

### Phase 3: Nice to Have (Could Have)
- [ ] Per-instrument duration customization
- [ ] Velocity curve presets
- [ ] Pattern versioning/history
- [ ] Pattern sharing/collaboration

---

## Testing Strategy

### Unit Tests
- [ ] Pattern model validates swing range (0.0-0.5)
- [ ] Export applies swing correctly
- [ ] Import with swing preserved
- [ ] Round-trip: generate → save → load → export (swing intact)

### Integration Tests
- [ ] Save pattern to disk with swing
- [ ] Load pattern from disk, swing preserved
- [ ] Export to MIDI, re-import, compare swing handling
- [ ] API accepts new fields in generate request

### Edge Cases
- [ ] Swing=0.0 (no swing)
- [ ] Swing=0.5 (maximum/triplet feel)
- [ ] Swing values outside range (should clamp)
- [ ] Missing swing field (should default to 0.0)
- [ ] Pattern name with special characters

---

## Breaking Changes Assessment

### For Users
- ✅ Backward compatible: swing defaults to 0.0 (existing behavior)
- ✅ Existing saved patterns load without errors
- ⚠️ Existing patterns won't have metadata fields

### For API Clients
- ✅ New fields are optional
- ✅ Existing code continues to work
- ⚠️ Should update to pass swing parameter for full feature support

### For MIDI Export
- ✅ Existing MIDI exports work unchanged
- ✅ New swing support is automatic if swing field present
- ⚠️ Swing not encoded in MIDI (expected behavior)

---

## Recommended Priority

**Start with Phase 1**: Add swing and name fields to Pattern model immediately

**Why**: 
1. Minimal code changes (just 2 fields)
2. Unblocks pattern saving with swing
3. Maintains backward compatibility
4. Can defer duration_preset until needed

**Timeline**: 1-2 hours for Phase 1

---

## Open Questions

1. **Where are patterns persisted?**
   - Database? (which one?)
   - JSON files? (what directory?)
   - Both?

2. **Should swing be pattern-global or per-track?**
   - Current: Global (whole pattern)
   - Alternative: Per-instrument swing values (complex)

3. **Do we need pattern versioning?**
   - For undo/redo within a session?
   - For sharing/collaboration?

4. **Should we support custom duration presets?**
   - Or just fixed presets (default, punchy, sustain, balanced)?

