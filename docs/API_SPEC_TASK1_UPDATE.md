# API Specification Update: Task #1
**New Pattern Generation Parameters**

---

## Endpoint: POST /api/v1/patterns/generate

### Updated Request Schema

```json
{
  "style": "techno|house|tech_house|minimal|dnb",
  "tempo": 20-300,
  "seed": "string (optional, for reproducibility)",
  "template": "standard|minimal|hip-hop|ambient|experimental (NEW - optional, default: standard)",
  "bass_synth": "electric|acoustic|synth|wavetable (NEW - optional, default: electric)"
}
```

### Updated Response Schema

```json
{
  "grid": [
    [0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0],  // Ch1: Kick
    [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],  // Ch2: Snare
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],  // Ch3: Clap
    [0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],  // Ch4: Tom
    [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],  // Ch5: Perc
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Ch6: Hat Closed
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],  // Ch7: Hat Open
    [0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0]   // Ch8: Bass
  ],
  "mixer": [60, 70, 0, 50, 40, 100, 30, 80],  // Channel volumes 0-100%
  "metadata": {
    "style": "techno",
    "tempo": 128,
    "seed": "my-beat",
    "template": "standard",
    "bass_synth": "electric",
    "generated_at": "2026-12-18T10:30:00Z",
    "generation_ms": 245
  }
}
```

---

## Changes Summary

### New Request Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `template` | enum | `standard` | Pattern arrangement style |
| `bass_synth` | enum | `electric` | Bass drum character |

### New Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `metadata.template` | string | The template used for this pattern |
| `metadata.bass_synth` | string | The bass synth used for this pattern |
| `metadata.generation_ms` | number | Milliseconds to generate (for performance tracking) |

### Backward Compatibility

✅ **Fully backward compatible.** Old clients (without template/bass_synth) still work:
- If not provided, backend defaults to `standard` template + `electric` bass_synth
- Response includes new fields (safe for old clients to ignore)

---

## Example Requests

### Example 1: Basic Request (backward compatible)

```bash
curl -X POST http://localhost:8765/api/v1/patterns/generate \
  -H "Content-Type: application/json" \
  -d '{
    "style": "techno",
    "tempo": 128
  }'
```

**Response:** Uses default `template: "standard"` + `bass_synth: "electric"`

---

### Example 2: With Template

```bash
curl -X POST http://localhost:8765/api/v1/patterns/generate \
  -H "Content-Type: application/json" \
  -d '{
    "style": "house",
    "tempo": 125,
    "template": "minimal",
    "seed": "house-minimal-v1"
  }'
```

**Response:** Returns sparse house pattern with minimal drum hits

---

### Example 3: Full Request

```bash
curl -X POST http://localhost:8765/api/v1/patterns/generate \
  -H "Content-Type: application/json" \
  -d '{
    "style": "dnb",
    "tempo": 180,
    "seed": "dnb-groove",
    "template": "experimental",
    "bass_synth": "wavetable"
  }'
```

**Response:** Complex DNB pattern with wavetable bass

---

## Validation Rules

```python
# Backend validation (Pydantic)

class GenerateRequest(BaseModel):
    style: Literal["techno", "house", "tech_house", "minimal", "dnb"]
    tempo: int = Field(..., ge=20, le=300)
    seed: Optional[str] = None
    template: Literal["standard", "minimal", "hip-hop", "ambient", "experimental"] = "standard"
    bass_synth: Literal["electric", "acoustic", "synth", "wavetable"] = "electric"

class GenerateResponse(BaseModel):
    grid: list[list[int]]  # 8x16 matrix
    mixer: list[int]  # 8 values, 0-100
    metadata: dict
```

### Validation Errors

```json
// Invalid style
{
  "detail": [
    {
      "loc": ["body", "style"],
      "msg": "value is not a valid enumeration member",
      "type": "type_error.enum"
    }
  ]
}
// HTTP 422 Unprocessable Entity

// Tempo out of range
{
  "detail": [
    {
      "loc": ["body", "tempo"],
      "msg": "ensure this value is less than or equal to 300",
      "type": "value_error.number.not_le"
    }
  ]
}
// HTTP 422 Unprocessable Entity
```

---

## Performance Expectations

| Scenario | Latency | Notes |
|----------|---------|-------|
| Generate (default) | <500ms | Typical case |
| Generate + seed (deterministic) | <500ms | Same seed = same pattern, still computed fresh |
| Generate (slow machine) | <2000ms | Backend health check will retry if needed |
| Backend down | Timeout error | Frontend shows "Cannot connect to pattern engine" |

---

## Migration Guide

### For Frontend Developers

**Before (old code):**
```typescript
const pattern = await generatePattern({
  style: "techno",
  tempo: 128,
  seed: "my-beat"
});
```

**After (new code):**
```typescript
const pattern = await generatePattern({
  style: "techno",
  tempo: 128,
  seed: "my-beat",
  template: "standard",        // NEW (optional)
  bass_synth: "electric"       // NEW (optional)
});

// Response now includes metadata.template, metadata.bass_synth
console.log(pattern.metadata.template);  // "standard"
console.log(pattern.metadata.bass_synth);  // "electric"
```

### For Backend Developers

**Before (old implementation):**
```python
@app.post("/api/v1/patterns/generate")
def generate_pattern(req: GenerateRequest):
    pattern = generate(req.style, req.tempo, req.seed)
    return { "grid": pattern, "mixer": mixer_defaults }
```

**After (new implementation):**
```python
@app.post("/api/v1/patterns/generate")
def generate_pattern(req: GenerateRequest):
    pattern = generate(
        req.style,
        req.tempo,
        req.seed,
        template=req.template,          # NEW
        bass_synth=req.bass_synth       # NEW
    )
    return {
        "grid": pattern,
        "mixer": mixer_defaults,
        "metadata": {
            "style": req.style,
            "tempo": req.tempo,
            "seed": req.seed,
            "template": req.template,     # NEW
            "bass_synth": req.bass_synth, # NEW
            "generated_at": datetime.now().isoformat(),
            "generation_ms": elapsed_ms
        }
    }
```

---

## Testing

### Test Cases

```bash
# Test 1: Default parameters (backward compat)
POST /api/v1/patterns/generate
{ "style": "techno", "tempo": 128 }
Expected: 200 OK, template="standard", bass_synth="electric"

# Test 2: Template changes pattern arrangement
POST /api/v1/patterns/generate
{ "style": "house", "tempo": 125, "template": "minimal" }
Expected: 200 OK, sparse pattern vs standard template

# Test 3: Bass synth affects mixer/sound
POST /api/v1/patterns/generate
{ "style": "techno", "tempo": 128, "bass_synth": "wavetable" }
Expected: 200 OK, different mixer balance than default

# Test 4: Seed reproducibility with new params
POST /api/v1/patterns/generate
{ "style": "dnb", "tempo": 180, "seed": "test", "template": "experimental" }
Result A: pattern_1
---
POST /api/v1/patterns/generate  (identical request)
Result B: pattern_1
Expected: pattern_1 == pattern_2 (same seed = same pattern)

# Test 5: Invalid template
POST /api/v1/patterns/generate
{ "style": "techno", "template": "invalid" }
Expected: 422 Unprocessable Entity
```

---

## Deprecation Policy

None at this time. All changes are **additive only** (new optional parameters).

**Future:** If we ever remove or rename parameters, we'll:
1. Announce deprecation 2+ versions in advance
2. Keep old parameters working (map to new ones)
3. Return deprecation warnings in response headers

---

## Documentation Links

- **User Guide:** [USER_GUIDE_GENERATOR.md](USER_GUIDE_GENERATOR.md)
- **Developer Guide:** [DEVELOPER_GUIDE_TASK1.md](DEVELOPER_GUIDE_TASK1.md)
- **Full API Spec:** [API_SPEC.md](API_SPEC.md)

---

**Updated:** December 18, 2026  
**Status:** Ready for implementation ✅
