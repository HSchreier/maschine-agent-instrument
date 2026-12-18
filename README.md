# 🎛️ Maschine Agent Instrument (MAI) v1.0

<div align="center">

[![Tests](https://github.com/HSchreier/maschine-agent-instrument/actions/workflows/test.yml/badge.svg?branch=dev)](https://github.com/HSchreier/maschine-agent-instrument/actions/workflows/test.yml)
[![Security](https://github.com/HSchreier/maschine-agent-instrument/actions/workflows/security.yml/badge.svg?branch=dev)](https://github.com/HSchreier/maschine-agent-instrument/actions/workflows/security.yml)

[![Backend Coverage](https://img.shields.io/badge/Backend%20Tests-16%20passing-brightgreen)](docs/TECH_DOC.md)
[![Gitleaks](https://img.shields.io/badge/Gitleaks-Pass-brightgreen)](docs/CICD.md)
[![Semgrep](https://img.shields.io/badge/Semgrep-SAST-blue)](docs/CICD.md)
[![Trivy](https://img.shields.io/badge/Trivy-Scan-brightgreen)](docs/CICD.md)

[![Python 3.11](https://img.shields.io/badge/Python-3.11.9-blue?logo=python)](backend/.python-version)
[![Rust](https://img.shields.io/badge/Rust-1.100.1-orange?logo=rust)](rust-toolchain.toml)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)](https://fastapi.tiangolo.com/)
[![Tauri](https://img.shields.io/badge/Tauri-v2%20scaffolded-24C8DB?logo=tauri)](docs/TECH_DOC.md)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](frontend/package.json)
[![bun](https://img.shields.io/badge/bun-package%20manager-fbf0df?logo=bun)](frontend/package.json)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Status-✅%20v1.0.0--alpha-brightgreen)](#-status)

**Stop sequencing. Start producing.**
AI generates a professional drum pattern for your Maschine in seconds — pick a style, pick a
tempo, done. Ships as a native desktop app: double-click, no Docker, no browser tab, no server.

[🎨 See It In Action](#-see-it-in-action) • [🎯 What](#-what) • [❓ Why](#-why) • [⚙️ How](#️-how) • [🛠️ Tech Stack](#-tech-stack) • [🚀 Quick Start](#-quick-start)

</div>

---

## 🎨 See It In Action

**Design mockups of the planned UI** — not the current throwaway bridge-check screen (see
[Current Build Status](#-current-build-status) for exactly what's implemented vs. designed).

### 🖥️ Desktop — Maschine Assistant

Sequencer + pattern controls on the left, a collapsible 3-step Maschine workflow (expansion →
configure → export) pinned to the right. Dark mode by default, Maschine-red accents.

![Desktop view of the Maschine Assistant generator](docs/screenshots/desktop.png)

### 📚 Expansion Browser

Search and filter all 114 Maschine Expansions by genre and mood, with status badges
(installed/owned/available) and pagination.

![Expansion browser showing a grid of Maschine Expansion cards](docs/screenshots/expansions.png)

### 📖 Project Guide Viewer

The 6-step walkthrough modal — numbered progress, settings reference, copy-to-clipboard,
previous/next navigation.

![Project guide modal showing step 1 of 6](docs/screenshots/guide.png)

<table>
<tr>
<td width="60%">

### 📱 Tablet Layout

Same functionality, tab-based navigation instead of a sidebar — built for 768–1024px.

![Tablet layout with tab navigation](docs/screenshots/tablet.png)

</td>
<td width="40%">

### 📲 Mobile Layout

Accordion sections, footer tab bar, 44px+ touch targets — full feature parity on a phone screen.

![Mobile layout with accordion sections](docs/screenshots/mobile.png)

</td>
</tr>
</table>

*Design system: Maschine Red (`#EC3013`) on near-black, Courier New for hardware-style labels,
light/dark theme support throughout. See [`docs/AGENTIC_ONBOARDING.md`](docs/AGENTIC_ONBOARDING.md)
for where this design language comes from.*

---

## 🎯 What

**Maschine Agent Instrument** generates professional drum patterns for Native Instruments Maschine
in seconds, as a **native desktop app** (macOS/Windows/Linux installer — not a hosted web app).
Pick a style and tempo, hit generate, and send a studio-ready beat straight to your Maschine —
no manual step programming, no hour lost to trial and error.

- 🎚️ **From blank grid to finished beat in under 5 minutes** — not the usual hour
- 🧠 **AI picks the kit, you pick the vibe** — recommendations from 114 official Expansions
- 🔁 **Every pattern is reproducible** — the same seed always regenerates the exact same beat
- 💻 **One installer, zero setup** — no Docker, no terminal, no account to create

### Planned Features (see [Current Build Status](#-current-build-status) for what's actually done today)

✨ **Pattern Generation** — *implemented*
- 🤖 5 styles: Techno, House, Tech House, Minimal, D&B
- 🎚️ Tempo 20–300 BPM
- 🎹 8×16 universal pattern format (8 instruments × 16 steps)
- 🔄 Deterministic generation (same seed = same pattern, exactly reproducible)

📚 **114 Maschine Expansions Library** — *planned, not built*
- Searchable/filterable browser, favorites, smart recommendations by style

🎛️ **Hardware Integration** — *planned, not built*
- MIDI export to Maschine Desktop, Maschine+ MCP automation (Phase 2), 16-pad grid visualization

📖 **Guided Workflow** — *planned, not built*
- 6-step project guide: expansion → style → tempo → generate → fine-tune → send

---

## ❓ Why

### The Problem

Manual Maschine workflows (sound selection, sequencing, trial-and-error, MIDI mapping) take
**1–2 hours** for what should be a 10-minute task.

### The Solution

MAI aims to cut that to **~5 minutes**: describe the vibe, get AI-recommended kits + an
AI-generated pattern, refine a few velocities, one-click send to the device.

### Business Goals

1. Reduce beat creation time from 1–2 hours → 10 minutes
2. Increase Maschine expansion adoption (users explore more kits)
3. Build a portfolio product showcasing AI + hardware integration
4. Create a reusable architecture other DAW integrations could follow

---

## ⚙️ How

### Architecture (current decision — see [`docs/TECH_DOC.md`](docs/TECH_DOC.md) for the full writeup)

MAI ships as a **Tauri desktop app**: a Rust shell owns the window and spawns the Python/FastAPI
backend as a local sidecar process. The React frontend renders in the OS's native webview, not a
browser tab. The backend never binds beyond `127.0.0.1` and is never exposed to the network.

```
┌───────────────────────────────────────────┐
│              Tauri Desktop App               │
│  ┌─────────────────┐   ┌──────────────────┐│
│  │  React Frontend   │──▶│  FastAPI Backend  ││
│  │  (native webview)  │   │  (local sidecar)  ││
│  └─────────────────┘   └──────────────────┘│
│  Rust shell: owns window, manages sidecar     │
└───────────────────────────────────────────┘
              │ MIDI (planned)
              ▼
     Native Instruments Maschine
```

**This replaces an earlier browser + Docker + Kubernetes/ArgoCD plan.** Target users are
non-technical musicians; a signed installer is more "it just works" than Docker Desktop + a kept-
open browser tab. Full tradeoffs and the decision record are in `docs/TECH_DOC.md`.

**Still web technology underneath** — React/TypeScript frontend, Python/FastAPI backend speaking
JSON over HTTP. What changed is packaging and distribution, not the stack.

### Pattern Generation (implemented today)

Each style defines, per instrument, which of the 16 steps are eligible to play. A seeded RNG
(`random.Random(seed)`) decides, per eligible step, whether it plays (70% chance) and at what
velocity (`70/90/110/120`). Same `(style, seed)` always reproduces the same grid. Full detail,
including the exact step-eligibility tables: [`docs/TECH_DOC.md`](docs/TECH_DOC.md) and
[`backend/app/services/pattern_gen.py`](backend/app/services/pattern_gen.py).

---

## 🏗️ Current Build Status

What actually exists in this repo right now — not the aspirational plan:

| Component | Status | Notes |
|---|---|---|
| **Backend API** | ✅ Built | FastAPI, 2 endpoints, 16 passing tests — see [`docs/API_SPEC.md`](docs/API_SPEC.md) |
| **Pattern generation** | ✅ Built | 5 styles, deterministic, unit-tested |
| **CI/CD** | ✅ Built | Tests + full security suite, branch protection on `dev`/`main` — see [`docs/CICD.md`](docs/CICD.md) |
| **Rust toolchain** | ✅ Set up | Pinned via `rust-toolchain.toml` |
| **`src-tauri/` desktop shell** | 🟡 Scaffolded | Compiles clean (`cargo check`); spawns backend sidecar from Rust on startup. Full `tauri dev` window+sidecar launch still being verified end-to-end |
| **Backend sidecar packaging** | 🟡 Working, not signed | PyInstaller `--onedir`, ad-hoc codesigned, verified serving real requests standalone — see `backend/build_sidecar.sh`. Real Developer ID signing/notarization not done |
| **`frontend/` React UI** | 🟡 Scaffolded | Vite+React+TS via bun, pinned to port 1420 for Tauri. Current `App.tsx` is a throwaway bridge-check screen, not real UI — real components still to adapt from Agentic Instruments, see [`docs/AGENTIC_ONBOARDING.md`](docs/AGENTIC_ONBOARDING.md) |
| **114 Expansions, MIDI send, project guide** | ❌ Not started | Planned per `PROJECT.md`, no code yet |
| **Code signing / notarization** | ❌ Not started | Needed before public distribution |

---

## 🛠️ Tech Stack

| Layer | Technology | Status |
|---|---|---|
| **Desktop shell** | Tauri v2 (Rust 1.100.1) | 🟡 Scaffolded, compiles clean |
| **Frontend** | React 19, TypeScript, Vite, bun | 🟡 Scaffolded (throwaway bridge-check UI) |
| **Sidecar packaging** | PyInstaller `--onedir` + ad-hoc codesign | 🟡 Working locally, not signed for distribution |
| **Backend** | FastAPI, Python 3.11.9 (pyenv-pinned) | ✅ Built |
| **Validation** | Pydantic | ✅ Built |
| **Backend testing** | pytest, httpx (`TestClient`) | ✅ Built, 16 tests |
| **Backend quality** | flake8, mypy, bandit | ✅ Clean |
| **CI/CD** | GitHub Actions | ✅ Built (`test.yml`, `security.yml`) |
| **Security scanning** | Gitleaks, Semgrep, Trivy, license check | ✅ Built, gating merges to `dev` |

No database yet — pattern generation is stateless (no persistence needed for the current
feature set). No Docker/Kubernetes/ArgoCD — superseded by the desktop pivot (see
[`docs/TECH_DOC.md`](docs/TECH_DOC.md)).

---

## 🚀 Quick Start

### Backend (works today)

```bash
git clone https://github.com/HSchreier/maschine-agent-instrument.git
cd maschine-agent-instrument/backend

pyenv local 3.11.9        # already pinned via .python-version
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

pip install -r requirements-test.txt
pytest -v                  # 16 tests should pass

uvicorn app.main:app --reload --port 8000
# http://localhost:8000/docs for interactive Swagger UI
```

### Desktop shell (Tauri + frontend)

```bash
# 1. Build the backend sidecar (PyInstaller, requires backend/venv already set up above)
cd backend && ./build_sidecar.sh && cd ..

# 2. Install JS deps (root: Tauri CLI, frontend: React app)
bun install
cd frontend && bun install && cd ..

# 3. Run the desktop app in dev mode
bun run tauri dev
```

This compiles the Rust shell (first run compiles ~350 crates — slow, cached after), starts the
Vite dev server on `localhost:1420`, opens a native window, and spawns the backend sidecar from
Rust. The current frontend is a bare-bones screen with two buttons to prove the bridge
(`/api/v1/status`, `/api/v1/patterns/generate`) — not the real UI yet.

---

## 🔄 CI/CD Pipeline

**Branch strategy:**

```
main/     → Empty, release-only. Protected: PR + review required, no force-push.
dev/      → Active development (Agentic Instruments fork + MAI work). Protected + admin-enforced:
            requires status-check, ✅ Security Status, 🔐 Gitleaks - Secret Scanning, 1 PR review.
feature/* → Branch per unit of work, PR into dev.
```

**Workflows:**

| Workflow | Trigger | Purpose |
|---|---|---|
| `test.yml` | PR, push | Backend tests (pytest), API contract tests, frontend tests (once it exists) |
| `security.yml` | PR, push, daily | Gitleaks, Semgrep, Trivy (fs + container), Bandit, license check |

Full detail, exact required-check names, and the local dev/test commands:
[`docs/CICD.md`](docs/CICD.md).

---

## 📚 Documentation

| Document | Purpose |
|---|---|
| [`docs/TECH_DOC.md`](docs/TECH_DOC.md) | Source of truth: architecture, repo structure, what's built vs. planned |
| [`docs/API_SPEC.md`](docs/API_SPEC.md) | Source of truth: exact backend API contract |
| [`docs/CICD.md`](docs/CICD.md) | CI/CD pipeline, branch protection, local dev commands |
| [`docs/AGENTIC_ONBOARDING.md`](docs/AGENTIC_ONBOARDING.md) | Project heritage (Agentic Instruments) + onboarding for new contributors/agents |
| [`PROJECT.md`](PROJECT.md) | Original project charter — aspirational scope/timeline, not current status |

---

## 👥 Team

| Role | Name |
|---|---|
| **Project Lead** | Helmut Schreier (helmut@privatefunction.net) |

---

## 📈 Status

```
Phase: 🟡 MVP Development — Week 1 (started Dec 18, 2026)
Target: Q1 2027

Done:      Backend API (2 endpoints), pattern generation, CI/CD, security gates, Rust toolchain,
           src-tauri/ + frontend/ scaffolded, sidecar spawns from Rust, PyInstaller packaging works
Next:      Verify full `tauri dev` window launch end-to-end, then real frontend components
           (adapt from Agentic Instruments) instead of the throwaway bridge-check screen
```

---

## 📞 Contact

Questions or contributions: open an issue on
[GitHub](https://github.com/HSchreier/maschine-agent-instrument/issues), or see
[CONTRIBUTING.md](CONTRIBUTING.md).

---

## 📄 License

MIT — see [LICENSE](LICENSE).

## 🙏 Acknowledgments

- **Native Instruments** — Maschine platform, MCP toolkit, 114 Expansions catalog concept
- **Agentic Instruments** (`midi-playground`) — universal 8×16 pattern format, device adapter
  architecture, UI/UX design system this project adapts from

---

<div align="center">

**Made by [Helmut Schreier](https://privatefunction.net)**

[⬆ Back to top](#-maschine-agent-instrument-mai-v10)

</div>
