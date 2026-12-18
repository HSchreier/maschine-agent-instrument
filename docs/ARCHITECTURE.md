# Architecture - Maschine Agent Instrument

Complete technical overview of the app's design and structure.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│          Tauri Native macOS Application (Rust)              │
│  Double-click launcher, background process manager          │
└──────────────────────────────────────────────────────────────┘
                              │
                              ├─────────────────────────────────┐
                              │                                 │
                   ┌──────────▼─────────┐      ┌──────────────▼──────┐
                   │  React Frontend    │      │  FastAPI Backend    │
                   │  (TypeScript)      │      │  Sidecar Process    │
                   │                    │      │                     │
                   │  localhost:1420    │◄────►│  127.0.0.1:8765     │
                   │                    │      │                     │
                   │ • Pattern Generator│      │ • Pattern service   │
                   │ • Expansions View  │      │ • Database queries  │
                   │ • Project Guide    │      │ • Guide generation  │
                   │ • Settings Panel   │      │                     │
                   └────────────────────┘      └─────────────────────┘
                              │                         │
                              │                         │
                              │          ┌──────────────▼──────────┐
                              │          │   SQLite Database       │
                              │          │                         │
                              │          │ • Maschine Expansions   │
                              │          │   (114 items)           │
                              │          │ • App Settings          │
                              │          └─────────────────────────┘
                              │
                   ┌──────────▼──────────┐
                   │  Local Filesystem   │
                   │                     │
                   │ • localStorage      │
                   │ • User preferences  │
                   │ • Pattern history   │
                   └─────────────────────┘
```

---

## Component Layers

### 1. Tauri Bridge (Native)

**Purpose:** Native app container, process management, IPC

**Responsibilities:**
- Launch React frontend (embedded in app)
- Spawn FastAPI backend sidecar
- Handle IPC messages
- Manage app lifecycle
- System tray integration

**Key Files:**
- `src-tauri/src/main.rs` — App entry point
- `src-tauri/tauri.conf.json` — Configuration

---

### 2. Frontend (React + TypeScript)

**Purpose:** User interface and interaction

**Tech Stack:**
- React 19 with TypeScript
- Vite for dev server & bundling
- CSS Grid/Flexbox for layout
- CSS variables for theming

**Key Components:**
- `MaschineGenerator` — Pattern generation controls
- `ExpansionsView` — Browse 114 Expansions
- `ProjectGuide` — 6-step walkthroughs
- `SettingsPanel` — Theme & preferences
- `EulaDialog` — First-launch legal acceptance

**Features:**
- Light/dark theme support
- Responsive design (desktop/tablet/mobile)
- Keyboard shortcuts (Cmd+G, Cmd+Z, Cmd+R)
- localStorage persistence

**Key Files:**
- `frontend/src/App.tsx` — Root component
- `frontend/src/components/` — Component library
- `frontend/src/services/api.ts` — HTTP client
- `frontend/src/hooks/useLocalStorage.ts` — Persistence

---

### 3. Backend (FastAPI + Python)

**Purpose:** Core business logic, database, pattern generation

**Tech Stack:**
- FastAPI for REST API
- SQLAlchemy for ORM
- SQLite for data
- NumPy/SciPy for pattern generation

**API Endpoints:**

| Endpoint | Method | Purpose | Performance |
|----------|--------|---------|-------------|
| `/api/v1/health` | GET | Server health check | <10ms |
| `/api/v1/patterns/generate` | POST | Generate pattern | ~400ms |
| `/api/v1/library/expansions` | GET | List expansions | ~150ms |
| `/api/v1/library/search` | GET | Search by genre/mood | ~150ms |
| `/api/v1/guides/generate` | POST | Generate project guide | ~20ms |
| `/api/v1/midi/devices` | GET | Detect MIDI devices | ~100ms |
| `/api/v1/midi/send` | POST | Send pattern to MIDI | ~500ms |

**Database Schema:**

```sql
-- Expansions Library
CREATE TABLE expansions (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  genre TEXT,
  moods TEXT,  -- JSON array
  native_instruments_id TEXT UNIQUE
);

-- Indexes for fast queries
CREATE INDEX idx_genre ON expansions(genre);
CREATE INDEX idx_moods ON expansions(moods);
```

**Key Files:**
- `backend/app/main.py` — FastAPI app setup
- `backend/app/routes/` — API endpoints
- `backend/app/services/` — Business logic
- `backend/app/models/` — SQLAlchemy ORM models
- `backend/app/database.py` — SQLite connection

---

### 4. Data Flow

#### Pattern Generation Flow

```
User Input (Style, Tempo)
    ↓
React Component: MaschineGenerator
    ↓
HTTP POST /api/v1/patterns/generate
    ↓
FastAPI Endpoint
    ↓
Pattern Service (NumPy)
    ↓
Generate 8×16 MIDI grid
    ↓
JSON Response (velocities, instruments)
    ↓
React State Update
    ↓
Render Grid UI
```

#### Library Search Flow

```
User Input (Genre, Mood)
    ↓
React Component: ExpansionsView
    ↓
HTTP GET /api/v1/library/search?genre=...&mood=...
    ↓
FastAPI Endpoint
    ↓
SQLite Query with Filters
    ↓
JSON Response (paginated results, 20 items/page)
    ↓
React State Update
    ↓
Render Grid UI
```

---

## State Management

### Frontend State

**Global State:**
- Current pattern (generator output)
- Selected expansion (expansion browser)
- Theme preference (light/dark/system)
- Undo history (pattern history stack)

**Local Component State:**
- Form inputs (tempo, style, genre filters)
- Loading states (API calls)
- UI toggles (open/close modals)

**Persistence:**
- localStorage for theme, preferences, EULA acceptance
- 10 KB total storage

---

## Network Communication

### Frontend ↔ Backend

**Protocol:** HTTP (localhost)

**Base URL:** `http://127.0.0.1:8765/api/v1`

**Request Format:**
```json
{
  "method": "POST",
  "url": "http://127.0.0.1:8765/api/v1/patterns/generate",
  "headers": {"Content-Type": "application/json"},
  "body": {
    "style": "techno",
    "tempo": 128,
    "seed": 42
  }
}
```

**Response Format:**
```json
{
  "style": "techno",
  "tempo": 128,
  "seed": 42,
  "instruments": ["kick", "snare", ...],
  "grid": [[60, 80, ...], ...]  // 8×16 velocity grid
}
```

---

## File Structure

```
maschine-agent-instrument/
├── src-tauri/                      # Tauri config & Rust code
│   ├── src/
│   │   └── main.rs                 # App entry point
│   ├── tauri.conf.json             # Tauri configuration
│   └── Cargo.toml                  # Rust dependencies
│
├── frontend/                       # React app
│   ├── src/
│   │   ├── App.tsx                 # Root component
│   │   ├── components/             # React components
│   │   ├── services/
│   │   │   └── api.ts              # HTTP client
│   │   ├── hooks/                  # Custom hooks
│   │   └── styles/                 # CSS
│   ├── package.json
│   └── vite.config.ts              # Vite config
│
├── backend/                        # FastAPI server
│   ├── app/
│   │   ├── main.py                 # FastAPI app
│   │   ├── routes/                 # API endpoints
│   │   ├── services/               # Business logic
│   │   ├── models/                 # SQLAlchemy models
│   │   └── database.py             # DB connection
│   ├── requirements.txt            # Python dependencies
│   └── data/
│       └── maschine_expansions.db  # SQLite database
│
├── docs/                           # Documentation
├── .github/workflows/              # CI/CD
├── package.json                    # Root npm config
└── README.md                       # Main docs
```

---

## Performance Optimization

### Frontend

- **Code splitting:** Lazy-load heavy components
- **CSS variables:** Fast theme switching (no reload)
- **localStorage:** Instant persistence
- **Request batching:** Combine multiple queries

### Backend

- **Database indexes:** Fast genre/mood queries
- **Response compression:** gzip for JSON
- **In-memory caching:** Expansions library cached
- **Async I/O:** Non-blocking database queries

---

## Security

### Network

- **Localhost only:** Backend never binds to external interface
- **No authentication:** Unnecessary (local-only)
- **No TLS:** Not needed (127.0.0.1)

### Data

- **No data collection:** No telemetry, no analytics
- **No external requests:** Entirely self-contained
- **No credentials stored:** No API keys, no passwords
- **localStorage:** Only theme & EULA acceptance

### Code

- **Input validation:** All API inputs validated
- **SQL injection protection:** SQLAlchemy ORM used
- **XSS prevention:** React auto-escapes output
- **CSRF:** Not applicable (no session-based auth)

---

## Extensibility

### Adding a New API Endpoint

1. **Create route** in `backend/app/routes/new_feature.py`:

```python
from fastapi import APIRouter

router = APIRouter(prefix="/api/v1/features", tags=["features"])

@router.get("/")
async def get_features():
    return {"features": [...]}
```

2. **Register route** in `backend/app/main.py`:

```python
from app.routes import new_feature
app.include_router(new_feature.router)
```

3. **Call from frontend** in `frontend/src/services/api.ts`:

```typescript
export async function getFeatures() {
  const response = await fetch('http://127.0.0.1:8765/api/v1/features');
  return response.json();
}
```

### Adding a New React Component

1. Create component in `frontend/src/components/MyComponent.tsx`
2. Import and use in parent component
3. Test with Vitest + React Testing Library

---

## Testing Strategy

### Backend (FastAPI)

- **Unit tests:** 20/20 passing
- **Integration tests:** Hit real database
- **Performance tests:** Benchmark all endpoints

### Frontend (React)

- **Component tests:** 24/24 EulaDialog tests
- **Integration tests:** API mocking
- **E2E tests:** Tauri app testing (pending)

---

## Deployment

### Development

```bash
npm run tauri dev
```

Runs with hot-reload and dev tools.

### Production

```bash
npm run tauri build
```

Creates:
- Unsigned .app bundle (46.78 MB)
- DMG installer (20.67 MB)

### Distribution

Upload DMG to GitHub Releases. GitHub Actions automatically handles:
1. macOS app build
2. DMG creation
3. Release upload
4. Slack notification

---

## Future Extensibility

### Phase 2: Hardware Integration

Add MIDI device detection and pattern sending:

```
Backend
├── Add `/api/v1/midi/devices` endpoint
├── Add `/api/v1/midi/send` endpoint
└── Backend sends MIDI to device

Frontend
├── Add MIDI device selector UI
├── Add send button to pattern UI
└── Show send status feedback
```

### Phase 3: Cloud Sync

Add cloud storage and sharing:

```
Backend
├── Add authentication
├── Add `/api/v1/patterns` CRUD endpoints
├── Add database for user patterns

Frontend
├── Add login UI
├── Add save/load pattern UI
├── Add share UI
```

---

## Support

For architecture questions or design discussions, [open an issue](https://github.com/HSchreier/maschine-agent-instrument/issues).
