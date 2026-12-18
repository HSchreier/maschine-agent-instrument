# CI/CD Pipeline Documentation

**Complete guide to MAI's automated testing, security, and deployment pipeline.**

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Git Branch Strategy](#git-branch-strategy)
3. [Workflow Jobs](#workflow-jobs)
4. [Test Requirements](#test-requirements)
5. [Security Checks](#security-checks)
6. [Deployment Process](#deployment-process)
7. [Local Development](#local-development)

---

## Overview

Maschine Agent Instrument uses **GitHub Actions** for CI/CD with **5 main workflows**:

| Workflow | Trigger | Purpose | Status |
|----------|---------|---------|--------|
| **test.yml** | PR, push to dev/main | Unit tests, type checks, linting | 🟢 Active |
| **security.yml** | PR, push, daily schedule | Secret scanning, SAST, container scan | 🟢 Active |
| **build-and-push.yml** | Push to dev/main | Build Docker images, push to registry | 🟢 Active |
| **deploy.yml** | Successful build | Deploy to k8s via ArgoCD | 🟢 Active |
| **release.yml** | Tag v* | Release to production | 🟢 Active |

---

## Git Branch Strategy

### Main Branches

```
main/
├── Status: Release branch (production)
├── Protection: Require PR review + all tests pass
├── Deployment: Manual approval only
└── Use: Never commit directly—only via PR from dev

dev/
├── Status: Development branch (working)
├── Protection: Require PR review + all tests pass
├── Deployment: Auto-deploy to staging on merge
└── Use: Integration branch for feature PRs
```

### Feature Branches

```
feature/*
├── Naming: feature/api-endpoints, feature/ui-components
├── Protection: None (developer's choice)
├── Tests: Run on PR, must pass to merge to dev
└── Deployment: None (staging only after dev merge)

hotfix/*
├── Naming: hotfix/critical-bug
├── Off: main branch
├── Protection: Require PR review + tests
└── Deployment: Auto-deploy to staging + prod (after approval)
```

### Branch Protection Rules

**main branch:**
- ✅ Require PR reviews: 1
- ✅ Require status checks to pass (all)
- ✅ Require branches to be up to date
- ✅ Allow auto-merge (if approved)
- ✅ Restrict who can push

**dev branch:**
- ✅ Require PR reviews: 1
- ✅ Require status checks to pass (all)
- ✅ Require branches to be up to date
- ✅ Allow auto-merge (if approved)

---

## Workflow Jobs

### 1. test.yml — Testing & Linting

**Triggers:**
- Push to `main`, `dev`, `feature/*`, `hotfix/*`
- Pull request to `main`, `dev`

**Jobs:**

#### backend-test
```bash
Job: Test Python backend
Time: ~5 min
Steps:
  1. Checkout code
  2. Set up Python 3.11
  3. Install dependencies (requirements.txt + requirements-test.txt)
  4. Lint: flake8 (syntax errors, then complexity)
  5. Type check: mypy (static type analysis)
  6. Run: pytest (unit tests with coverage)
  7. Report: codecov (coverage to codecov.io)

Requirements:
  - ALL tests must pass
  - Coverage >= 80% (enforced with --cov-fail-under=80)
  - NO mypy errors
  - NO flake8 critical errors

Fail if:
  - Any test fails
  - Coverage < 80%
  - Type errors found
  - Flake8 syntax errors
```

**What to test (backend):**
- ✅ Pattern generation (deterministic RNG)
- ✅ Maschine MIDI conversion
- ✅ 114 Expansions database
- ✅ API endpoints (all 7)
- ✅ Project guide generation
- ✅ Error handling

#### frontend-test
```bash
Job: Test React frontend with bun
Time: ~4 min
Steps:
  1. Checkout code
  2. Set up bun
  3. Install dependencies (frozen-lockfile for determinism)
  4. Format check: prettier
  5. Lint: ESLint (all rules)
  6. Type check: TypeScript strict mode
  7. Run: vitest (unit tests with coverage)
  8. Check: Coverage >= 70%
  9. Report: codecov

Requirements:
  - ALL tests must pass
  - Coverage >= 70%
  - NO TypeScript errors
  - NO ESLint errors
  - Format: prettier (auto-fixed if needed)

Fail if:
  - Any test fails
  - Coverage < 70%
  - Type errors found
  - Lint errors found
```

**What to test (frontend):**
- ✅ Component rendering (GenerateView, ExpansionBrowser, Guide)
- ✅ State management (Zustand store)
- ✅ User interactions (button clicks, knob drag)
- ✅ Responsive layouts (desktop, tablet, mobile)
- ✅ MIDI pattern generation
- ✅ Error boundaries

#### api-contract-test
```bash
Job: Integration test with live API
Time: ~3 min
Services:
  - PostgreSQL 15 (health check)
Steps:
  1. Checkout code
  2. Set up Python
  3. Install dependencies
  4. Start uvicorn server on :8000
  5. Run pytest (test_api_contracts.py)
  6. Assert: All 7 endpoints respond correctly

Requirements:
  - FastAPI server must start
  - All endpoints must respond with correct status codes
  - Database must be accessible

Fail if:
  - Server fails to start
  - Endpoints return wrong status codes
  - Database connection fails
```

**What to test (API contracts):**
- ✅ GET /api/v1/expansions (200, returns list)
- ✅ POST /api/v1/patterns/generate (200, valid pattern)
- ✅ POST /api/v1/patterns/send (202, job ID)
- ✅ GET /api/v1/library/presets (200, returns presets)
- ✅ POST /api/v1/library/presets (201, created)
- ✅ POST /api/v1/guide/generate (200, HTML)
- ✅ GET /api/v1/status (200, health)

#### security-check (Trivy FS Scan)
```bash
Job: Filesystem vulnerability scan
Time: ~1 min
Steps:
  1. Checkout code
  2. Run trivy scan (filesystem)
  3. Output SARIF format
  4. Upload to GitHub Security tab

Fail if:
  - CRITICAL vulnerabilities found in dependencies
```

#### status-check
```bash
Job: Final gate
Time: Instant
Decision:
  if backend-test.failed || frontend-test.failed || security-check.failed:
    exit 1  ❌ BLOCK MERGE
  else:
    exit 0  ✅ ALLOW MERGE

This job ensures:
  - ALL jobs must pass
  - Any failure blocks the entire PR
  - Developer must fix and re-run
```

---

### 2. security.yml — Full Security Suite

**Triggers:**
- Push to any branch
- Pull request
- Daily at 02:00 UTC (scheduled)

**Jobs:**

#### gitleaks
```
Tool: Gitleaks
Purpose: Detect secrets (API keys, tokens, credentials)
Config: .gitleaksconfig.toml

Rules:
  - AWS keys (AKIA*)
  - GitHub tokens
  - Slack tokens
  - Private keys (RSA, SSH, PGP)
  - MongoDB connections
  - JWT tokens

Fail if: ANY secret found
```

#### semgrep
```
Tool: Semgrep (Static Analysis Security Testing)
Purpose: Code analysis against OWASP Top 10

Rulesets:
  - p/security-audit (general security)
  - p/owasp-top-ten (injection, XSS, etc.)
  - p/python (Python-specific)
  - p/typescript (TypeScript-specific)
  - p/docker (container best practices)

Warn if: Issues found (non-blocking)
```

#### dependabot-audit
```
Jobs:
  1. Run bandit (Python security)
     - Input validation
     - SQL injection
     - Unsafe deserialization
     - Hardcoded passwords

  2. Run npm audit (frontend)
     - Vulnerable dependencies
     - Outdated libraries

Output: JSON reports + console output
Fail if: Critical vulnerabilities
```

#### trivy-fs-scan
```
Tool: Trivy
Purpose: Scan dependencies for CVEs

Scans:
  - Python requirements
  - npm packages
  - Docker base images

Severity: CRITICAL, HIGH (blocks low)
Output: SARIF format → GitHub Security tab
```

#### container-scan
```
Tool: Trivy container
Purpose: Scan built Docker images

Builds:
  - mai-backend:scan
  - mai-frontend:scan

Scans both for:
  - Vulnerable base images
  - Installed package vulnerabilities
  - Misconfiguration issues
```

#### license-check
```
Tool: pip-licenses, bun licenses
Purpose: License compliance

Generates:
  - backend-licenses.json
  - backend-licenses.md
  - frontend-licenses.txt

Checks for:
  - GPL licenses (may conflict)
  - Proprietary licenses
  - MIT/Apache compliance
```

#### security-status
```
Final gate:
  if gitleaks.failed:
    exit 1  ❌ SECRETS DETECTED
  else if semgrep.failed:
    warn ⚠️  Review issues
  else if dependabot.failed:
    warn ⚠️  Vulnerabilities found
  else:
    echo ✅ Security passed
```

---

### 3. build-and-push.yml — Docker Build

**Triggers:**
- Push to `main`, `dev`
- Tag `v*` (releases)

**Jobs:**

#### build-backend
```
Builds: mai-backend Docker image
From: docker/Dockerfile.backend
Push: ghcr.io/HSchreier/maschine-agent-instrument/backend

Tags:
  - ghcr.io/.../backend:dev (latest on dev branch)
  - ghcr.io/.../backend:main (latest on main)
  - ghcr.io/.../backend:sha-xyz (commit-specific)
  - ghcr.io/.../backend:v1.0 (release tags)

Cache: Layer caching to registry (faster rebuilds)
Time: ~2 min (with cache) / ~8 min (cold)
```

#### build-frontend
```
Builds: mai-frontend Docker image
From: docker/Dockerfile.frontend
Push: ghcr.io/HSchreier/maschine-agent-instrument/frontend

Tags: (same as backend)

Cache: Layer caching
Time: ~2 min (with cache) / ~6 min (cold)
```

#### verify-images
```
Verifies built images can run:
  1. mai-backend:dev --help
  2. mai-frontend:dev npm -v

Ensures:
  - Base image correct
  - Dependencies installed
  - Entry points work
```

---

### 4. deploy.yml — GitOps Deployment

**Triggers:**
- Successful build-and-push
- Manual push to .gitops/ directory

**Environment Decision:**
```
if branch == "main":
  environment = "production"
  namespace = "mai-prod"
else:
  environment = "staging"
  namespace = "mai-staging"
```

**Jobs:**

#### deploy
```
Steps:
  1. Checkout main repo
  2. Checkout GitOps repo (separate -gitops repo)
  3. Update image references in kustomize manifests
     - backend-patch.yaml: new digest
     - frontend-patch.yaml: new digest
  4. Git commit + push to GitOps repo
  5. Trigger ArgoCD sync
     - ArgoCD detects manifest change
     - ArgoCD applies to k8s cluster
     - Pods restart with new images

Time: ~5 min (k8s rollout)
```

#### verify-deployment
```
Steps:
  1. Wait 30 seconds (let k8s start pods)
  2. Health check loop (30 attempts, 10s each):
     - GET /health endpoint
     - Retry if fails
     - Success if 200 OK within 5 min
  3. Smoke tests:
     - curl /api/v1/maschine/expansions
     - curl /api/v1/status
  4. Slack notification (success/failure)

Fail if:
  - Health check fails after 5 min
  - Smoke tests fail
```

---

## Test Requirements

### Backend (Python)

**Minimum Coverage:** 80%

```bash
# Run tests locally
cd backend
pytest tests/ -v --cov=app --cov-report=html

# View coverage report
open htmlcov/index.html
```

**Test Files Structure:**
```
backend/tests/
├── __init__.py
├── test_api_contracts.py      # API endpoint tests
├── test_pattern_generation.py  # Pattern logic
├── test_midi_conversion.py     # Maschine MIDI mapping
├── test_expansions_db.py       # 114 expansions library
├── test_guide_generation.py    # 6-step guide
├── conftest.py                 # Pytest fixtures
└── fixtures/
    ├── sample_patterns.json
    └── maschine_expansions.json
```

**Example Test:**
```python
def test_pattern_generation_deterministic():
    """Same seed = same pattern"""
    gen1 = generate_pattern(seed=42, style="techno")
    gen2 = generate_pattern(seed=42, style="techno")
    assert gen1 == gen2

def test_maschine_midi_mapping():
    """8 parts map to 16 pads correctly"""
    pattern = generate_pattern()
    midi = convert_to_maschine_midi(pattern)
    assert midi.channel == 10  # Drums channel
    assert len(midi.notes) <= 16  # Max 16 pads
```

### Frontend (Node/bun)

**Minimum Coverage:** 70%

```bash
# Run tests locally
cd frontend
bun run test -- --coverage

# View coverage report
open coverage/index.html
```

**Test Files Structure:**
```
frontend/src/__tests__/
├── components/
│   ├── GenerateView.test.tsx
│   ├── ExpansionBrowser.test.tsx
│   └── ProjectGuideViewer.test.tsx
├── state/
│   └── store.test.ts
├── lib/
│   ├── pattern.test.ts
│   └── midi.test.ts
└── setup.ts  # Test environment setup
```

**Example Test:**
```typescript
describe("GenerateView", () => {
  it("generates pattern on button click", async () => {
    const { getByRole } = render(<GenerateView />);
    const button = getByRole("button", { name: /generate/i });
    
    await userEvent.click(button);
    
    await waitFor(() => {
      expect(getByText(/pattern generated/i)).toBeInTheDocument();
    });
  });
});
```

---

## Security Checks

### Gitleaks Rules

```toml
# Detects these patterns
- AWS keys: AKIA[0-9A-Z]{16}
- GitHub tokens: ghp_*, github_pat_*
- Slack: xox[baprs]-*
- MongoDB: mongodb://user:pass@
- Private keys: -----BEGIN RSA/SSH/PGP PRIVATE KEY-----
- Generic: api_key=, apikey:, etc.
```

**Whitelist (allowed files):**
```
- *.lock files (npm, yarn)
- *.md files (documentation)
- .env.example (template only)
- docs/ directory
- package.json (no secrets there)
```

### Semgrep Rules

**Runs against:**
- Python code (backend/)
- TypeScript code (frontend/)
- Dockerfile (docker/)

**Examples:**
```
# SQL Injection
query = f"SELECT * FROM users WHERE id={user_input}"  ❌

# XSS in React
<div dangerouslySetInnerHTML={{__html: userInput}} />  ❌

# Hard-coded credentials
API_KEY = "your_actual_key_here"  ❌
```

### Trivy Scans

**Checks:**
- Known CVEs in dependencies
- Outdated base images
- Misconfiguration (exposed ports, etc.)

**Severity Levels:**
- 🔴 CRITICAL (blocks merge)
- 🟠 HIGH (warning)
- 🟡 MEDIUM (info)
- 🟢 LOW (info)

---

## Deployment Process

### To Staging (dev branch)

```
1. Create feature branch: git checkout -b feature/my-feature
2. Make changes + commit
3. Push to GitHub: git push origin feature/my-feature
4. Create PR → dev
5. GitHub runs tests (must pass ✅)
6. Code review + approval
7. Merge to dev (auto-merge)
   → build-and-push.yml runs
   → Docker images built + pushed
   → deploy.yml runs
   → ArgoCD syncs to staging k8s cluster
   → Health check verifies deployment
8. Smoke tests pass ✅
9. Slack notification sent
```

### To Production (main branch)

```
1. After staging test, create PR: dev → main
2. GitHub runs tests (must pass ✅)
3. Code review + approval (may require 2 reviewers)
4. Merge to main
   → build-and-push.yml runs
   → Docker images built + pushed
   → (MANUAL) ArgoCD deployment to prod
   → Health check + smoke tests
5. Roll back if issues:
   git revert main
   ArgoCD auto-syncs to previous version
```

### Emergency Hotfix

```
1. Create hotfix branch: git checkout -b hotfix/critical-bug
2. Fix + test locally
3. Push to GitHub: git push origin hotfix/critical-bug
4. Create PR → main (not dev, skip to prod)
5. Fast-track review (expedited)
6. Merge to main
7. Deploy immediately to prod (manual approval)
8. After fix verified, merge to dev
```

---

## Local Development

### Setup

```bash
# Install Python 3.11 (pyenv)
pyenv install 3.11.0
pyenv local 3.11.0

# Install Node 22 (nvm)
nvm install 22
nvm use 22

# Or install bun
curl -fsSL https://bun.sh/install | bash

# Backend
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
pip install -r requirements-test.txt

# Frontend
cd ../frontend
bun install  # or npm install
```

### Run Tests Locally

```bash
# Backend tests
cd backend
pytest tests/ -v

# Frontend tests
cd frontend
bun run test

# Frontend tests (watch mode)
bun run test -- --watch

# Check coverage
pytest backend/tests/ --cov=app --cov-report=html
bun run test -- --coverage
```

### Pre-commit Hook (recommended)

```bash
# Install
pip install pre-commit
pre-commit install

# Or create .git/hooks/pre-commit manually
#!/bin/bash
set -e

cd backend && pytest tests/ && cd ..
cd frontend && bun run lint && cd ..

echo "✅ Pre-commit checks passed"
```

### Linting & Formatting

```bash
# Backend
cd backend
black app/              # Format
flake8 app/             # Lint
mypy app/               # Type check

# Frontend
cd frontend
bun run format          # Prettier
bun run lint            # ESLint
bun run type-check      # TypeScript
```

---

## Troubleshooting

### Test Fails: "Coverage too low"

```
❌ Backend coverage 75% below 80% threshold

Solution:
  1. Write more tests
  2. Check uncovered lines: pytest --cov-report=term-missing
  3. Run specific test: pytest tests/test_foo.py -v
```

### Gitleaks: "Secrets detected"

```
❌ Gitleaks: Secrets detected in repository

Solution:
  1. Remove secret from code
  2. Remove from git history: git-filter-repo
  3. Force push (if allowed): git push --force
  4. Rotate the actual secret (API key, password, etc.)
```

### Docker Build Fails

```
❌ Build failed: Base image not found

Solution:
  1. Check Dockerfile.backend / Dockerfile.frontend
  2. Verify base image: docker pull python:3.11-slim
  3. Clear cache: docker buildx prune
  4. Rebuild: docker build -t mai-backend .
```

---

## Related Documents

- [ARCHITECTURE.md](ARCHITECTURE.md) — System design
- [API_SPEC.md](API_SPEC.md) — Endpoint documentation
- [SECURITY.md](SECURITY.md) — Security policies
- [COVERAGE.md](COVERAGE.md) — Test coverage reports
