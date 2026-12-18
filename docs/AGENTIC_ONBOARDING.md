# Onboarding: Heritage & Current State

**Read this first if you're new to the project** — human contributor or AI agent picking up a
session. It answers "where did this come from" and "what actually exists right now," which is
easy to get wrong by skimming `PROJECT.md` (the original aspirational charter) or `README.md`
(product-facing) in isolation.

---

## Where MAI Comes From

MAI is not a from-scratch project. It specializes a mature sibling project:

**Source:** `midi-playground` — published as **"Agentic Instruments"** — a universal MIDI pattern
generator supporting 8 drum machines (Rhythm Wolf, Elektron Rytm/Digitakt, Roland TR-8S, OP-Z,
Volca Keys, **Maschine MK3**, generic MIDI). Local path at time of handover:
`/Users/helle/Workspace/dev1/midi-playground`.

**What MAI inherits conceptually** (see `MASCHINE_SPECIALIST.md` and
`MASCHINE_IMPLEMENTATION_SUMMARY.md` in that repo for the originals):

- **Universal 8×16 pattern format** — 8 instrument rows × 16 steps. MAI's
  `backend/app/models/pattern.py` uses this same shape.
- **Maschine MCP mapping research** — how to map the 8×16 format onto Maschine's 16 pads, channel
  10, and (for Maschine+) the 100+ tool MCP surface (`create_pattern`, `add_notes`, `set_tempo`,
  genre/expansion browsing, etc.). Not yet implemented in MAI — this is the reference for when
  `/api/v1/patterns/send` gets built.
- **UI/UX design system** — 5 responsive mockups, design tokens (Maschine Red `#EC3013` + dark
  `#1A1A1A`), 9 component specs (MaschineGenerator, ExpansionBrowser, TempoControl, PadGrid,
  SequencerPreview, ProjectGuideViewer, etc.) — documented in that repo's
  `docs/maschine-specialist/` and `MASCHINE_IMPLEMENTATION_SUMMARY.md`. Not yet copied into MAI's
  `frontend/` (which doesn't exist yet).
- **Zustand state pattern, React component architecture** (Knob, LED, LCD, StepPad,
  SequencerGrid) — reusable React pieces in that repo's `frontend/src/components/`.

**License note:** that project's `MASCHINE_SPECIALIST.md` itself adapts concepts from
`NativeInstruments/claude` (Apache-2.0) — MCP tool schema, genre production templates, expansion
catalog structure. If MAI ever copies code (not just concepts) from either source, carry the
attribution forward. See that file's "License & Attribution" section for exact wording.

## What MAI Actually Changed (the pivot)

The original plan (still what `PROJECT.md` and the early `README.md` describe) was a **browser +
Docker + Kubernetes/ArgoCD** web app, matching Agentic Instruments' own distribution model
("Browser-Based, Zero Setup... open a tab, connect via USB" — Web MIDI API talks to hardware
directly from Chrome).

That changed on 2026-12-18: MAI now ships as a **native desktop app (Tauri)**, not a hosted web
app. Reasoning and full tradeoffs are in `docs/TECH_DOC.md` and the session memory entry
`desktop-pivot-tauri`. Short version: target users are non-technical DJs/musicians; a signed
double-click installer is more "dummy-proof" than Docker Desktop + a kept-open browser tab.

**Concretely, this means:** don't port Agentic Instruments' Docker/Web-MIDI-in-browser approach
literally. Reuse its *pattern logic, data shapes, and UI design* — not its deployment model.

## What Exists in MAI Right Now

Don't assume anything beyond this list — check `docs/TECH_DOC.md`'s "Known Gaps" section too:

- ✅ Backend: FastAPI, 2 endpoints (`/api/v1/status`, `/api/v1/patterns/generate`), 16 passing
  tests, pyenv-pinned Python 3.11.9. See `docs/API_SPEC.md` for the exact contract.
- ✅ CI/CD: `test.yml` + `security.yml` (Gitleaks, Semgrep, Trivy, Bandit, license check), branch
  protection on `dev` (admin-enforced, 3 required checks) and `main` (empty, release-only). See
  `docs/CICD.md`.
- ✅ Rust toolchain installed and pinned (`rust-toolchain.toml`, 1.100.1).
- ❌ `src-tauri/` shell — not scaffolded yet.
- ❌ `frontend/` — not scaffolded yet. This is where Agentic Instruments' component library should
  get adapted from, once started.
- ❌ 114 Expansions data, MIDI send, MCP integration, project guide generation — all planned per
  `PROJECT.md`, none implemented.

## For a Future AI Agent Session

If you're picking this up cold:

1. Read `docs/TECH_DOC.md` first — it's the real architecture, kept in sync with the code.
2. Read `docs/API_SPEC.md` for the exact backend contract before writing frontend code against it.
3. Check `git log --oneline dev` and `git status` — docs can lag a commit or two behind; the code
   and git history are the final authority, same rule as above (code > docs > plan).
4. Don't re-litigate the Tauri-vs-browser or Tauri-vs-Electron decisions without new information —
   they were made deliberately with tradeoffs the user already weighed. If something's changed
   that reopens them, say so explicitly rather than silently reverting.
5. `main` is intentionally empty and protected. All work happens via `feature/*` → PR → `dev`.
