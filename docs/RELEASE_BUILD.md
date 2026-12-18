# Release Build Guide - v1.0.0-alpha

## Production Release Package

### Option 1: Standalone Web App (Recommended for MVP)

```bash
# Build both backend and frontend for production
./scripts/build-release.sh

# Output structure:
dist/
├── backend/
│   ├── app/              # FastAPI application
│   ├── requirements.txt  # Production dependencies
│   └── Dockerfile
├── frontend/
│   ├── dist/            # Vite build output (209KB)
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml   # Single command deployment
```

### Option 2: Docker Containers

```bash
# Build containers
docker-compose build

# Run locally
docker-compose up

# Access at http://localhost
```

### Option 3: Electron Desktop App

**Future release (v1.1)** - Bundle React + FastAPI into native app

```bash
# npm install -D electron electron-builder
# Configure electron/main.js to spawn Python backend
# Build: npm run electron:build
```

---

## Build Steps

### 1. Backend Production Build

```bash
cd backend

# Install production dependencies only
pip install -r requirements.txt --no-dev

# Run tests
pytest tests/

# Build wheel
python setup.py bdist_wheel

# Output: dist/maschine_agent-1.0.0-py3-none-any.whl
```

### 2. Frontend Production Build

```bash
cd frontend

# Install dependencies
npm ci  # Clean install

# Type check
npx tsc --noEmit

# Build
npm run build

# Output: dist/ (209KB, 70KB gzipped)
```

### 3. Create Release Package

```bash
# Tag commit
git tag -a v1.0.0-alpha -m "Release v1.0.0-alpha"
git push origin v1.0.0-alpha

# Create GitHub release
gh release create v1.0.0-alpha \
  --title "Maschine Agent Instrument v1.0.0-alpha" \
  --notes "Production-ready AI drum pattern generator for Maschine"
```

---

## Deployment Options

### Option A: Vercel + Railway (Recommended)

**Frontend:** Vercel
```bash
npm install -g vercel
cd frontend && vercel deploy --prod
```

**Backend:** Railway
```bash
# Push to main branch
git push origin main

# Railway auto-deploys from GitHub
# Set VITE_API_URL=https://api.railway.app/v1 in Vercel
```

**Result:** 
- Frontend at `maschine-agent.vercel.app`
- Backend at `api.railway.app`
- Zero infrastructure management

### Option B: Docker Hub + AWS

**Push to Docker Hub**
```bash
docker login
docker-compose build
docker tag maschine-agent-backend:latest $USER/maschine-agent-backend:1.0.0-alpha
docker push $USER/maschine-agent-backend:1.0.0-alpha
```

**Deploy to ECS/Kubernetes**
```bash
# AWS ECS task definition
aws ecs register-task-definition --cli-input-json file://ecs-task-def.json
```

### Option C: Self-Hosted

**Single server deployment**
```bash
ssh ubuntu@your-server.com
git clone https://github.com/HSchreier/maschine-agent-instrument.git
cd maschine-agent-instrument
docker-compose up -d
```

---

## Release Checklist

- [ ] All tests passing (backend + frontend)
- [ ] Zero TypeScript errors
- [ ] Zero console errors/warnings
- [ ] MIDI export tested on real Maschine
- [ ] Documentation updated
- [ ] README.md reflects current status
- [ ] Changelog.md created
- [ ] Git tag created (v1.0.0-alpha)
- [ ] GitHub release created with binary/artifacts
- [ ] CI/CD pipeline passing
- [ ] Performance metrics verified (<200ms API, 1.44s build)

---

## Post-Release

### Monitoring

```bash
# Backend health check
curl https://api.railway.app/health

# Frontend uptime
# Monitor at Vercel dashboard
```

### Feedback Collection

- GitHub Issues for bug reports
- Discussions for feature requests
- Analytics dashboard for usage patterns

### Next Release (v1.0.1)

- [ ] Bug fixes from user feedback
- [ ] Performance optimizations
- [ ] Additional Maschine expansion categories
- [ ] Pattern preview/playback feature

---

## Version Numbers

- **v1.0.0-alpha** - Current release (all core features, testing phase)
- **v1.0.0-beta** - Community feedback incorporated
- **v1.0.0** - Production stable
- **v1.1.0** - Electron desktop app
- **v1.2.0** - Maschine+ MCP integration

---

## Support

**Issues:** https://github.com/HSchreier/maschine-agent-instrument/issues  
**Discussions:** https://github.com/HSchreier/maschine-agent-instrument/discussions  
**Email:** helmut@privatefunction.net
