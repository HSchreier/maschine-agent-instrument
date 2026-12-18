# API Specification - Maschine Agent Instrument

Complete REST API documentation for the FastAPI backend.

---

## Base URL

```
http://127.0.0.1:8765/api/v1
```

---

## Health Check

### GET `/health`

Check if backend is running.

**Response:**
```json
{
  "status": "ok",
  "version": "0.1.0",
  "timestamp": "2026-12-18T14:32:00Z"
}
```

**Performance:** <10ms

---

## Pattern Generation

### POST `/patterns/generate`

Generate a drum pattern for the specified style and tempo.

**Request:**
```json
{
  "style": "techno",
  "tempo": 128,
  "seed": 42
}
```

**Parameters:**

| Parameter | Type | Required | Range | Default |
|-----------|------|----------|-------|---------|
| `style` | string | Yes | techno, house, tech_house, minimal, dnb | — |
| `tempo` | number | No | 20–300 | 128 |
| `seed` | number | No | 0–999999 | Random |

**Response:**
```json
{
  "style": "techno",
  "tempo": 128,
  "seed": 42,
  "instruments": [
    "kick",
    "snare",
    "clap",
    "tom",
    "perc",
    "closed_hat",
    "open_hat",
    "bass"
  ],
  "grid": [
    [100, 90, 0, 85, 0, 0, 0, 0, 100, 0, 0, 0, 100, 0, 0, 90],
    [0, 0, 100, 0, 0, 0, 100, 0, 0, 0, 100, 0, 0, 0, 100, 0],
    [0, 0, 0, 0, 100, 0, 0, 0, 0, 0, 0, 0, 100, 0, 0, 0],
    ...
  ],
  "created_at": "2026-12-18T14:32:00Z"
}
```

**Grid Format:**
- 8×16 matrix (8 instruments, 16 steps)
- Values: 0–127 (MIDI velocity)
- 0 = no note, 1–127 = velocity

**Performance:** ~400ms

---

## Expansions Library

### GET `/library/expansions`

List all 114 Maschine Expansions with pagination.

**Query Parameters:**

| Parameter | Type | Required | Default |
|-----------|------|----------|---------|
| `page` | number | No | 1 |
| `page_size` | number | No | 20 |
| `genre` | string | No | — |
| `mood` | string | No | — |

**Request:**
```
GET /library/expansions?page=1&page_size=20&genre=techno
```

**Response:**
```json
{
  "total": 114,
  "page": 1,
  "page_size": 20,
  "pages": 6,
  "data": [
    {
      "id": 1,
      "name": "Maschine Essentials",
      "description": "Core sounds for all music production",
      "genre": "general",
      "moods": ["versatile", "professional"],
      "native_instruments_id": "maschine_essentials"
    },
    {
      "id": 2,
      "name": "Deep Techno",
      "description": "Deep techno kits and loops",
      "genre": "techno",
      "moods": ["dark", "hypnotic", "deep"],
      "native_instruments_id": "deep_techno"
    }
    ...
  ]
}
```

**Performance:** ~150ms

---

### GET `/library/search`

Search Expansions by genre and mood.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | No | Search query (name or description) |
| `genre` | string | No | Filter by genre |
| `mood` | string | No | Filter by mood |
| `page` | number | No | Page number (default: 1) |
| `page_size` | number | No | Items per page (default: 20) |

**Request:**
```
GET /library/search?genre=house&mood=energetic&page=1
```

**Response:**
```json
{
  "total": 8,
  "page": 1,
  "page_size": 20,
  "pages": 1,
  "data": [
    {
      "id": 15,
      "name": "House Grooves",
      "description": "Modern house production kits",
      "genre": "house",
      "moods": ["energetic", "uplifting"],
      "native_instruments_id": "house_grooves"
    },
    ...
  ]
}
```

**Performance:** ~150ms

---

### GET `/library/genres`

Get available genres.

**Response:**
```json
{
  "genres": [
    "general",
    "techno",
    "house",
    "tech_house",
    "minimal",
    "dnb",
    "drum_and_bass",
    "hip_hop",
    "ambient",
    "industrial",
    "lo_fi"
  ]
}
```

---

### GET `/library/moods`

Get available moods.

**Response:**
```json
{
  "moods": [
    "dark",
    "bright",
    "energetic",
    "calm",
    "hypnotic",
    "deep",
    "uplifting",
    "aggressive",
    "warm",
    "cold",
    "vintage",
    "modern",
    "experimental",
    "versatile",
    "professional"
  ]
}
```

---

## Project Guides

### POST `/guides/generate`

Generate a 6-step project guide customized to style and expansion.

**Request:**
```json
{
  "style": "techno",
  "expansion_id": 42,
  "tempo": 128
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `style` | string | Yes | Pattern style |
| `expansion_id` | number | Yes | Expansion ID from library |
| `tempo` | number | No | Tempo (for suggestions) |

**Response:**
```json
{
  "steps": [
    {
      "number": 1,
      "title": "Load the Expansion",
      "instructions": "<p>Open Maschine and load the <strong>Deep Techno</strong> expansion from your library.</p>",
      "tips": ["Check that all 32 pads are loaded", "Browse through the drum kits"]
    },
    {
      "number": 2,
      "title": "Create a New Scene",
      "instructions": "<p>Start a new scene on page 1 for your techno pattern.</p>",
      "tips": ["Use Cmd+N for new scene", "Name it 'Techno Draft'"]
    },
    ...
  ],
  "expansion_name": "Deep Techno",
  "total_steps": 6
}
```

**Step Format:**
- HTML-formatted instructions
- Numbered 1–6
- Tips for each step
- Customized to expansion

**Performance:** ~20ms

---

## MIDI Integration

### GET `/midi/devices`

Detect available MIDI output devices.

**Response:**
```json
{
  "devices": [
    {
      "id": "midiout_1",
      "name": "Maschine MK3",
      "manufacturer": "Native Instruments",
      "available": true
    },
    {
      "id": "midiout_2",
      "name": "Ableton Push",
      "manufacturer": "Ableton",
      "available": false
    }
  ]
}
```

**Performance:** ~100ms

---

### POST `/midi/send`

Send a generated pattern to a MIDI device.

**Request:**
```json
{
  "device_id": "midiout_1",
  "pattern": {
    "style": "techno",
    "tempo": 128,
    "instruments": ["kick", "snare", ...],
    "grid": [[100, 0, ...], ...]
  },
  "channel": 1,
  "start_step": 0
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `device_id` | string | Yes | MIDI device ID |
| `pattern` | object | Yes | Generated pattern object |
| `channel` | number | No | MIDI channel (1–16, default: 1) |
| `start_step` | number | No | Starting step (0–15, default: 0) |

**Response:**
```json
{
  "status": "sent",
  "device": "Maschine MK3",
  "timestamp": "2026-12-18T14:32:00Z",
  "notes_sent": 64
}
```

**Performance:** ~500ms

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Invalid style",
  "detail": "Style must be one of: techno, house, tech_house, minimal, dnb",
  "status": 400
}
```

### Common Errors

| Status | Error | Cause |
|--------|-------|-------|
| 400 | Invalid parameter | Missing or invalid query/body parameter |
| 404 | Not found | Expansion ID doesn't exist |
| 500 | Server error | Backend error (file issue) |
| 503 | Service unavailable | Backend starting up |

---

## Rate Limiting

No rate limiting for local-only API (127.0.0.1).

---

## Examples

### Generate a House Pattern

```bash
curl -X POST http://127.0.0.1:8765/api/v1/patterns/generate \
  -H "Content-Type: application/json" \
  -d '{
    "style": "house",
    "tempo": 120,
    "seed": 123
  }'
```

### Search for Deep Techno Expansions

```bash
curl "http://127.0.0.1:8765/api/v1/library/search?genre=techno&mood=deep"
```

### Generate Project Guide

```bash
curl -X POST http://127.0.0.1:8765/api/v1/guides/generate \
  -H "Content-Type: application/json" \
  -d '{
    "style": "minimal",
    "expansion_id": 42,
    "tempo": 128
  }'
```

### Send Pattern to MIDI

```bash
curl -X POST http://127.0.0.1:8765/api/v1/midi/send \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "midiout_1",
    "pattern": {...},
    "channel": 1
  }'
```

---

## Testing

All endpoints are tested with:
- **20 integration tests** (all passing)
- **Request/response validation**
- **Performance benchmarks**

See [TEST_REPORT.md](../TEST_REPORT.md) for details.

---

## Support

**API questions?** [Open an issue](https://github.com/HSchreier/maschine-agent-instrument/issues)
