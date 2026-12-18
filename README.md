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
[![Tauri](https://img.shields.io/badge/Tauri-desktop%20shell-24C8DB?logo=tauri)](docs/TECH_DOC.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Status-🟡%20In%20Development-orange)](#-status)

**AI-powered drum pattern generator for Native Instruments Maschine**
*A native desktop app — no browser tab, no Docker, no server to run.*

[🎯 What](#-what) • [❓ Why](#-why) • [⚙️ How](#️-how) • [🛠️ Tech Stack](#-tech-stack) • [🚀 Quick Start](#-quick-start) • [📚 Docs](#-documentation)

</div>

---

## 🎯 What

**Maschine Agent Instrument** generates professional drum patterns for Native Instruments Maschine
in seconds, as a **native desktop app** (macOS/Windows/Linux installer — not a hosted web app).
Instead of manually sequencing for an hour, pick a style and tempo and MAI generates a reproducible
8×16 pattern instantly.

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
| **`src-tauri/` desktop shell** | ❌ Not started | Next up |
| **`frontend/` React UI** | ❌ Not started | Will adapt components from Agentic Instruments — see [`docs/AGENTIC_ONBOARDING.md`](docs/AGENTIC_ONBOARDING.md) |
| **114 Expansions, MIDI send, project guide** | ❌ Not started | Planned per `PROJECT.md`, no code yet |
| **Code signing / notarization** | ❌ Not started | Needed before public distribution |

---

## 🛠️ Tech Stack

| Layer | Technology | Status |
|---|---|---|
| **Desktop shell** | Tauri (Rust) | Decided, not scaffolded |
| **Frontend** | React 18, TypeScript, Vite, bun | Not started |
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

### Desktop shell / frontend

Not scaffolded yet — see [Current Build Status](#-current-build-status). This section will be
filled in once `src-tauri/` and `frontend/` exist.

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

Done:      Backend API (2 endpoints), pattern generation, CI/CD, security gates, Rust toolchain
Next:      src-tauri/ shell, spawn backend as sidecar, verify bridge end-to-end
Then:      frontend/ (adapt Agentic Instruments components)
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
