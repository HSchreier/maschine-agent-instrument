# Technical Documentation

**Source of truth for how MAI is actually built.** This describes what exists in the repo today,
not the aspirational plan. See `PROJECT.md` for the original charter/timeline — where it
disagrees with this doc or the code, this doc (and the code) wins.

---

## Architecture

MAI ships as a **native desktop app**, not a hosted web app. See
`.claude/memory` entry `desktop-pivot-tauri` for the decision record; summary:

```
┌─────────────────────────────────────────────┐
│              Tauri Desktop App                │
│                                                │
│  ┌──────────────────┐   ┌───────────────────┐│
│  │  React Frontend    │   │  FastAPI Backend  ││
│  │  (native webview)  │──▶│  (local sidecar   ││
│  │                     │   │   process)        ││
│  │  HTTP, localhost    │   │  127.0.0.1:<port>││
│  └──────────────────┘   └───────────────────┘│
│                                                │
│  Rust shell (Tauri) owns the window, spawns   │
│  and manages the sidecar process lifecycle     │
└─────────────────────────────────────────────┘
              │
              │ MIDI (later)
              ▼
     Native Instruments Maschine
```

- **No Docker, no Kubernetes, no ArgoCD for distribution.** Those were part of the original
  browser-based plan and are superseded. `docker/` and `.gitops/` may still exist in the repo but
  are not the shipping path — treat as legacy/optional unless a later decision revives them.
- **No public network exposure.** The backend binds to `127.0.0.1` and only the bundled frontend
  talks to it. CORS is locked to `tauri://localhost` / the Tauri dev port.
- **Still web technology.** Frontend is React/TypeScript/HTML/CSS; backend is Python/FastAPI
  speaking JSON over HTTP. What changed is packaging and distribution, not the tech stack itself.

## Repository Structure (current, real)

```
maschine-agent-instrument/
├── backend/                       # FastAPI service, bundled as a Tauri sidecar
│   ├── app/
│   │   ├── main.py                # FastAPI app, CORS, router wiring, /api/v1/status
│   │   ├── api/v1/maschine/
│   │   │   └── patterns.py        # POST /api/v1/patterns/generate
│   │   ├── services/
│   │   │   └── pattern_gen.py     # Pattern generation algorithm (source of truth for styles)
│   │   └── models/
│   │       └── pattern.py         # Pydantic models: Style, GenerateRequest, Pattern
│   ├── tests/
│   │   ├── test_pattern_gen.py    # Generation logic unit tests
│   │   └── test_api_contracts.py  # Endpoint contract tests (TestClient)
│   ├── requirements.txt           # Runtime deps (fastapi, uvicorn, pydantic)
│   ├── requirements-test.txt      # + pytest, httpx, mypy, flake8, bandit
│   ├── pytest.ini
│   └── .python-version            # pyenv pin: 3.11.9
│
├── frontend/                      # Not yet scaffolded
├── src-tauri/                     # Not yet scaffolded
│
├── docs/
│   ├── TECH_DOC.md                # This file
│   ├── API_SPEC.md                # Endpoint source of truth
│   ├── CICD.md                    # CI/CD pipeline, branch protection
│   └── AGENTIC_ONBOARDING.md      # Heritage + onboarding for new contributors/agents
│
├── rust-toolchain.toml            # Pins Rust 1.100.1 + rustfmt/clippy
└── README.md
```

## Backend Implementation

### Pattern model (`app/models/pattern.py`)

- `INSTRUMENTS`: fixed, ordered list of 8 — `kick, snare, clap, tom, perc, closed_hat, open_hat,
  bass`. Order matters: it's the row order of `Pattern.grid` and (later) the pad-mapping order for
  Maschine.
- `STEPS = 16`.
- `Style` enum: `techno`, `house`, `tech_house`, `minimal`, `dnb`.
- `Pattern.grid`: `list[list[int]]`, shape `8 × 16`, values are MIDI velocities `0-127` (`0` = off).

### Generation algorithm (`app/services/pattern_gen.py`)

1. Each `Style` maps to a `StyleTemplate`: a `tempo_range` (informational, not yet enforced) and
   `candidate_steps` — per instrument, which of the 16 step indices are *eligible* to play.
2. Seeded with `random.Random(seed)`. If no seed given, one is generated and **returned in the
   response** so the exact pattern can be replayed later.
3. For every instrument, for every step in that instrument's candidate set: `PLAY_PROBABILITY`
   (0.7) chance to play; if it plays, velocity is `rng.choice((70, 90, 110, 120))`.
4. A step outside an instrument's candidate set for that style is always `0` — this is a hard
   invariant, tested in `test_only_plays_on_candidate_steps`.

**Why seeded `random.Random`, not `secrets`:** this is intentionally not cryptographic randomness
— reproducibility (same seed → same pattern) is the goal, not unpredictability. Bandit's B311
warning on this is a correct flag for the wrong context here; suppressed with `# nosec B311` and
an inline reason at both call sites.

### API (`app/api/v1/maschine/patterns.py`, `app/main.py`)

See `docs/API_SPEC.md` — do not duplicate endpoint details here.

## Testing

```bash
cd backend
pyenv local 3.11.9        # already committed via .python-version
python -m venv venv
source venv/bin/activate
pip install -r requirements-test.txt
pytest -v                 # 16 tests
flake8 app --max-line-length=100
mypy app --ignore-missing-imports
bandit -r app -q
```

All four currently pass clean against the code in this repo.

## Toolchain Versions (pinned)

| Tool | Version | Pin location |
|---|---|---|
| Python | 3.11.9 | `backend/.python-version` (pyenv) |
| Rust | 1.100.1 | `rust-toolchain.toml` (rustup) |
| Node/bun | bun latest (CI), Node 22 (local, via nvm) | `.github/workflows/test.yml`, `DEVELOPER_SETUP.md` |

## Known Gaps / Not Yet Built

- `src-tauri/` — the desktop shell itself. Backend currently only runs standalone via `uvicorn`;
  nothing spawns it as a sidecar yet.
- `frontend/` — no React app exists yet. `midi-playground` (Agentic Instruments) has a reusable
  component library to adapt — see `docs/AGENTIC_ONBOARDING.md`.
- 114 Maschine Expansions data, MIDI send/MCP integration, project guide generation — all planned,
  none implemented. Do not assume these exist when writing code that depends on them.
- Code signing / notarization for the eventual installer — not started.
