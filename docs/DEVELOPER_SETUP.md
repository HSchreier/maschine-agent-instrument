# Developer Setup Guide

**Goal:** Get your development environment ready in 15 minutes. Everyone uses the exact same tool versions.

---

## Prerequisites

- macOS 11+, Linux, or Windows (WSL2)
- Homebrew (macOS) or apt (Linux)
- 5GB free disk space
- Git installed

---

## Step 1: Install Version Managers (5 minutes)

**Choose Option A or B:**

### Option A: Individual Version Managers (Recommended)

```bash
# Node Version Manager (NVM)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Python Version Manager (PYENV)
brew install pyenv  # macOS
# Linux: https://github.com/pyenv/pyenv#installation

# Rust Version Manager (RUSTUP)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Reload shell
exec bash  # or exec zsh if using zsh
```

### Option B: All-in-One Version Manager (asdf)

```bash
brew install asdf  # macOS
# Linux: https://asdf-vm.com/guide/getting-started.html

# Install plugins
asdf plugin add nodejs
asdf plugin add python
asdf plugin add rust

# Reload shell
exec bash  # or exec zsh
```

---

## Step 2: Clone & Load Versions (2 minutes)

```bash
# Clone the repository
git clone https://github.com/HSchreier/maschine-agent-instrument.git
cd maschine-agent-instrument

# Option A: Load each version manager
nvm use 22.23.5           # Loads Node from .nvmrc
cd backend
pyenv local 3.11.9        # Loads Python from .python-version
cd ..
rustup override set 1.100.1  # Loads Rust from rust-toolchain.toml

# Option B: If using asdf
asdf install  # Installs all versions from .tool-versions
```

---

## Step 3: Install Dependencies (5 minutes)

```bash
# 1. Install Node dependencies (root + frontend)
bun install
cd frontend && bun install && cd ..

# 2. Create Python virtual environment
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements-test.txt

# Verify backend works
pytest -v
# Should see: 16 tests passed ✅

# Come back to root
cd ..

# 3. Build backend sidecar
cd backend && ./build_sidecar.sh && cd ..
```

---

## Step 4: Verify Everything (2 minutes)

```bash
# Verify versions
node --version        # Should be v22.23.5
python --version      # Should be 3.11.9 (from backend venv)
rustc --version       # Should be 1.100.1

# Verify backend API works
cd backend
source venv/bin/activate  # Activate venv if not already
uvicorn app.main:app --reload --port 8000 &
sleep 2
curl http://localhost:8000/api/v1/status  # Should return {"status": "ok"}
kill %1  # Stop the server
cd ..

# Verify frontend builds
cd frontend
bun run type-check   # TypeScript type checking
bun run lint         # Linting
# Should see: ✅ no errors
cd ..
```

---

## Step 5: Enable Git Hooks (1 minute)

```bash
# Install Husky for pre-push validation
bash .husky/install.sh

# Verify hooks are active
git config core.hooksPath .husky
# If you see ".husky" output, you're good!
```

---

## Development Commands

### Frontend Only

```bash
cd frontend
bun run dev        # Start Vite dev server on localhost:5173
bun run test       # Run Vitest tests
bun run lint       # Run Oxlint linter
bun run format     # Format code with Prettier
bun run type-check # TypeScript type checking
```

### Backend Only

```bash
cd backend
source venv/bin/activate  # Activate virtual environment

# Development server
uvicorn app.main:app --reload --port 8000
# API docs at http://localhost:8000/docs

# Testing
pytest -v                     # Run all tests
pytest tests/test_name.py -v  # Run specific test file
pytest -v --cov=app          # With coverage

# Quality checks
flake8 app --max-line-length=100  # PEP 8 linting
mypy app --ignore-missing-imports # Type checking
bandit -r app -q                   # Security scan
```

### Desktop App (Tauri)

```bash
# 1. Build backend sidecar first (required once)
cd backend && ./build_sidecar.sh && cd ..

# 2. Run the app in dev mode
bun run tauri dev
# Opens native window, Vite dev server on localhost:1420, spawns backend sidecar

# 3. Build for distribution (later)
bun run tauri build
# Creates installer/app bundle for your platform
```

---

## Common Issues & Solutions

### "nvm: command not found"

```bash
# Add to ~/.bashrc or ~/.zshrc:
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Then:
exec bash  # Reload shell
```

### "python: command not found" or wrong version

```bash
# Make sure you're in the backend directory and loaded pyenv:
cd backend
pyenv local 3.11.9
python --version  # Should be 3.11.9

# Or activate venv:
source venv/bin/activate
python --version
```

### "rustc: error: could not compile"

```bash
# Update Rust:
rustup update
rustup override set 1.100.1

# Or let cargo use the pinned version:
rustc --version  # Should be 1.100.1
```

### "Port 8765 already in use"

```bash
# Backend sidecar couldn't bind. Kill the existing process:
lsof -ti:8765 | xargs kill -9

# Or change the port in src-tauri/src/lib.rs
```

### "Module not found" or import errors

```bash
# Reinstall dependencies:
cd frontend && bun install && cd ..
cd backend && pip install -r requirements-test.txt && cd ..
```

---

## Git Hooks (Pre-Push Validation)

Every time you `git push`, these checks run automatically:

✅ Backend tests (pytest)  
✅ Backend linting (flake8)  
✅ Backend type checking (mypy)  
✅ Backend security (bandit)  
✅ Frontend tests (vitest)  
✅ Frontend linting (oxlint)  

**If any fail, the push is blocked.** Fix locally and retry.

```bash
# Check status before pushing:
cd backend && pytest -v && flake8 app --max-line-length=100 && mypy app --ignore-missing-imports

# If all pass, you can push:
git push

# If hooks block you:
# 1. Read the error message
# 2. Fix the issue locally
# 3. Run the check again (above)
# 4. Commit the fix: git commit -am "fix: ..."
# 5. Try push again
```

---

## Workflow: Starting a Day

```bash
# 1. Navigate to project
cd /Users/helle/Workspace/dev1/maschine-agent-instrument

# 2. Load versions (if not auto-loaded)
nvm use 22.23.5
cd backend && pyenv local 3.11.9 && source venv/bin/activate && cd ..

# 3. Create feature branch
git checkout -b feature/your-feature

# 4. Start coding!
cd frontend && bun run dev  # or cd backend && uvicorn app.main:app --reload

# 5. When ready to commit
git add .
git commit -m "feat: your feature description"
git push  # Hooks run, validate everything

# 6. Create PR on GitHub
# (Wait for CI/CD + code review)
```

---

## Workflow: Syncing Latest Changes

```bash
# 1. Make sure you're on a clean branch
git status  # Should show nothing or only new untracked files

# 2. Update from GitHub
git checkout dev
git pull origin dev

# 3. Rebase your feature branch
git checkout feature/your-feature
git rebase dev

# 4. Reinstall dependencies (in case they changed)
bun install
cd backend && pip install -r requirements-test.txt && cd ..

# 5. Run tests to verify everything still works
cd backend && pytest -v && cd ..
```

---

## Troubleshooting: Full Reset

If something is completely broken:

```bash
# 1. Clean everything
cd /Users/helle/Workspace/dev1/maschine-agent-instrument
rm -rf frontend/node_modules backend/venv .husky node_modules
rm -f bun.lock

# 2. Reload version managers
nvm use 22.23.5
cd backend && pyenv local 3.11.9 && cd ..

# 3. Reinstall everything
bun install
cd frontend && bun install && cd ..
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements-test.txt
cd ..

# 4. Rebuild sidecar
cd backend && ./build_sidecar.sh && cd ..

# 5. Try running tests
cd backend && pytest -v && cd ..
```

---

## Need Help?

- **Versions:** See memory file `version_management.md` for detailed setup
- **Backend:** See `docs/API_SPEC.md` for API details, `docs/TECH_DOC.md` for architecture
- **Frontend:** See `docs/AGENTIC_ONBOARDING.md` for design system, `docs/CODE_REVIEW_CHECKLIST.md` for standards
- **Git Hooks:** See `docs/GIT_HOOKS_SETUP.md` for pre-push configuration
- **Desktop App:** See `README.md` for quick start, `docs/TECH_DOC.md` for architecture

---

## Next Steps

1. ✅ Follow steps 1–5 above
2. ✅ Verify everything with the commands in Step 4
3. 🔄 Choose your first task from `FULL_BUILD_PLAN.md` (Phase 1 or Phase 2)
4. 🔄 Create a feature branch: `git checkout -b feature/your-task`
5. 🔄 Code, test, commit, push (hooks validate automatically)
6. 🔄 Create PR on GitHub (CI/CD validates, code review happens)
7. ✅ Merge to `dev` once approved

**Ready to build!** 🚀
