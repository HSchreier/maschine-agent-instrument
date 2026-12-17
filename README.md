# Maschine Agent Instrument (MAI) v1.0

**Standalone Production-Ready Project**

An AI-powered drum pattern generator for Native Instruments Maschine with intelligent expansion selection, guided workflows, and professional effect recommendations.

**Status:** 🟡 In Development (Phase 1: MVP)  
**Target Release:** 2027 Q1  
**License:** MIT

---

## 🎯 Project Overview

**What:** AI generates drum patterns for Maschine users (Desktop + Maschine+)  
**Why:** 60% faster beat creation with 114 professional expansions  
**How:** Web UI → API → MIDI + project guide (6 steps)

**Users:**
- 🎛️ Maschine Desktop (v3.7.3+) — MIDI-based workflow
- 🎛️ Maschine+ — Full MCP automation

---

## 📊 Project Structure

```
Mashine-Agent-Instrument/
├── backend/                    # FastAPI server
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/maschine/   # Endpoints
│   │   ├── services/          # Business logic
│   │   └── models/            # Data models
│   ├── tests/
│   └── requirements.txt
│
├── frontend/                   # React web UI
│   ├── src/
│   │   ├── components/maschine/
│   │   ├── views/
│   │   └── lib/
│   ├── package.json
│   └── tsconfig.json
│
├── docs/                       # Documentation
│   ├── PROJECT_CONCEPT.md
│   ├── ARCHITECTURE.md
│   ├── API_SPEC.md
│   ├── TECH_DOC.md
│   └── design/
│       ├── mockups/
│       └── design-system.md
│
├── .github/                    # CI/CD
│   └── workflows/
│       ├── test.yml
│       ├── build.yml
│       └── deploy.yml
│
├── .gitops/                    # GitOps
│   └── kustomization.yaml
│
├── docker/                     # Containerization
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── docker-compose.yml
│
└── PROJECT.md                  # Project charter
```

---

## 🚀 Quick Start

```bash
# Clone & setup
git clone <repo>
cd Mashine-Agent-Instrument

# Backend
cd backend && pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend && npm install && npm run dev

# Open http://localhost:3000
```

---

## 📋 Deliverables

**MVP (v1.0):**
- ✅ Web UI (desktop, tablet, mobile)
- ✅ 7 REST API endpoints
- ✅ 114 Maschine Expansions library
- ✅ Pattern generation (8×16 format)
- ✅ 6-step project guide
- ✅ MIDI export
- ✅ CI/CD pipeline
- ✅ Comprehensive documentation

**Timeline:** 4 weeks (2 backend, 2 frontend)

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [PROJECT_CONCEPT.md](docs/PROJECT_CONCEPT.md) | Business goals, scope |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design, data flow |
| [API_SPEC.md](docs/API_SPEC.md) | Endpoint specifications |
| [TECH_DOC.md](docs/TECH_DOC.md) | Technical implementation |
| [design/](docs/design/) | UI mockups, design system |

---

## 🔄 Development Workflow

```
Branch: feature/maschine-agent-instrument
  ├── backend/api         → Backend team
  ├── frontend/ui         → Frontend team
  └── docs/               → Product team

PR → Code Review → Tests → Merge to dev
dev → (weekly) → staging
staging → (approved) → main (release)
```

---

## 🎯 Success Criteria

- ✅ All 7 API endpoints working
- ✅ Frontend components built & responsive
- ✅ 50+ unit tests (backend)
- ✅ 20+ integration tests (frontend)
- ✅ MIDI export tested on real Maschine
- ✅ Docs complete & reviewed
- ✅ CI/CD passing all checks

---

## 👥 Team

- Backend Lead: TBD
- Frontend Lead: TBD
- Product Manager: TBD
- QA Lead: TBD

---

## 📞 Contact

Helmut Schreier (helmut@privatefunction.net)
