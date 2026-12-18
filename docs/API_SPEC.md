# API Specification

**This document is the source of truth for the backend API.** It describes only what is actually
implemented in `backend/app/`. If this doc and the code disagree, the code wins — fix this file.

The API is a local-only FastAPI service. In production it runs as a Tauri sidecar process on
`127.0.0.1` and is never exposed to the network; the only client is the bundled frontend. CORS is
restricted to `tauri://localhost` and the Tauri dev port (`http://localhost:1420`) — see
`backend/app/main.py`.

---

## `GET /api/v1/status`

Health check.

**Response `200`**
```json
{ "status": "ok" }
```

Implementation: `backend/app/main.py`

---

## `POST /api/v1/patterns/generate`

Generate an 8-instrument × 16-step drum pattern.

**Request body**

| Field | Type | Required | Constraints |
|---|---|---|---|
| `style` | string enum | yes | one of: `techno`, `house`, `tech_house`, `minimal`, `dnb` |
| `tempo` | integer | yes | `20 <= tempo <= 300` |
| `seed` | integer \| null | no | if omitted, a random seed is generated and returned in the response |

```json
{ "style": "techno", "tempo": 128, "seed": 42 }
```

**Response `200`**

```json
{
  "style": "techno",
  "tempo": 128,
  "seed": 42,
  "instruments": ["kick", "snare", "clap", "tom", "perc", "closed_hat", "open_hat", "bass"],
  "grid": [
    [120, 0, 0, 0, 90, 0, 0, 0, 110, 0, 0, 0, 70, 0, 0, 0],
    [0, 0, 0, 0, 0, ...],
    ...
  ]
}
```

- `grid` is always `8` rows (fixed order, matches `instruments`) × `16` columns.
- Each cell is a MIDI velocity `0-127`. `0` means the step is off.
- **Determinism:** the same `(style, tempo, seed)` always produces the same `grid`. `tempo` does
  not affect the grid itself (no tempo-dependent branching yet) but is echoed back and validated.
- **Same seed, same style → same grid, regardless of `tempo` value.**

**Response `422`** — invalid `style` (not one of the 5 enum values) or `tempo` outside `20-300`.
FastAPI's standard Pydantic validation error body.

Implementation: `backend/app/api/v1/maschine/patterns.py`, generation logic in
`backend/app/services/pattern_gen.py`.

### Style → candidate step tables

Each style defines, per instrument, which of the 16 steps are *eligible* to play. At generation
time, each eligible step has a 70% chance of playing (`PLAY_PROBABILITY` in `pattern_gen.py`), and
if it plays, velocity is chosen from `(70, 90, 110, 120)`. A step never plays outside its
instrument's eligible set for that style. Exact tables live in `STYLE_TEMPLATES` in
`pattern_gen.py` — treat that dict as the source of truth for tempo ranges and step eligibility;
this doc intentionally doesn't duplicate the full table to avoid drift.

| Style | Tempo range |
|---|---|
| `techno` | 120-140 |
| `house` | 118-128 |
| `tech_house` | 122-128 |
| `minimal` | 120-130 |
| `dnb` | 160-180 |

Note: tempo range is informational only right now — the endpoint does not reject a tempo outside
a style's range as long as it's within the global `20-300` bound. Revisit if product requirements
need per-style tempo enforcement.

---

## Not Yet Implemented

These were in the original project plan (`PROJECT.md`) but have no code yet. Do not document them
above as if they exist — add a new section here, or above once real, when they land:

- `POST /api/v1/patterns/send` — send a pattern to Maschine via MIDI/MCP
- `GET /api/v1/library/presets` / `POST /api/v1/library/presets`
- `POST /api/v1/guide/generate` — 6-step project guide
- `GET /api/v1/expansions` — 114 Maschine Expansions library

---

## Testing

Contract tests: `backend/tests/test_api_contracts.py`
Generation logic unit tests: `backend/tests/test_pattern_gen.py`

```bash
cd backend
source venv/bin/activate
pytest -v
```
