# Test Infrastructure & Test Servers

**Project:** Maschine Agent Instrument (MAI)  
**Version:** 1.0.0  
**Last Updated:** December 18, 2026

---

## Overview

The MAI test infrastructure consists of multiple environments (local, CI, staging, production) with comprehensive automated and manual testing strategies.

---

## Environment Tiers

### 1. Local Development

**Purpose:** Developer testing during feature development  
**Hardware:** Developer's machine  
**Updated:** Continuous (HMR enabled)  
**Tests:** Unit tests, manual testing

```bash
# Start dev server
npm run dev
# Running on http://localhost:1420

# Run tests
npm test

# Watch mode for development
npm test -- --watch src/components
```

**Configuration:**
```json
{
  "backend_url": "http://localhost:8765",
  "mcp_url": "http://maschine-plus.local:3019/mcp",
  "log_level": "debug",
  "features": {
    "mcp_integration": false,
    "analytics": false
  }
}
```

### 2. CI/CD Pipeline

**Purpose:** Automated testing on every commit  
**Platform:** GitHub Actions  
**Hardware:** GitHub runners (macOS, Windows, Linux)  
**Updated:** On each push to dev/main  
**Tests:** Unit tests, build verification, type checking, linting

```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version-file: '.nvmvc'
      
      - run: npm ci
      - run: npm run lint
      - run: npm run build
      - run: npm test
```

### 3. Staging Server

**Purpose:** Pre-release testing by QA team  
**URL:** https://staging.mai.example.com  
**Hardware:** AWS t3.medium (2 vCPU, 4GB RAM)  
**Updated:** Nightly builds from dev branch  
**OS:** Ubuntu 22.04 LTS

```bash
# Staging deployment
ssh ubuntu@staging.mai.example.com
cd /opt/mai
git pull origin dev
npm install
npm run build
pm2 restart mai-backend
pm2 restart mai-frontend
```

**Configuration:**
```json
{
  "backend_url": "https://api-staging.mai.example.com",
  "mcp_url": "http://maschine-plus.local:3019/mcp",
  "analytics": true,
  "sentry_dsn": "https://staging-key@sentry.example.com/123",
  "log_level": "info"
}
```

**Staging Tests:**
- Full UI/UX testing by QA team
- Hardware integration testing (MIDI devices)
- Performance testing (load benchmarks)
- Security testing (OWASP top 10)
- Accessibility testing (screen readers, keyboard nav)

### 4. Production Server

**Purpose:** Live user environment  
**URL:** https://mai.example.com  
**Hardware:** AWS t3.large (2 vCPU, 8GB RAM) + load balancer  
**Updated:** Monthly releases from main branch  
**OS:** Ubuntu 22.04 LTS with auto-scaling

```bash
# Production deployment (automated via CI/CD)
# Manual only if emergency hotfix needed
ssh ubuntu@prod.mai.example.com
cd /opt/mai
git pull origin main
npm install --production
npm run build
pm2 restart mai-backend
pm2 restart mai-frontend
```

**Configuration:**
```json
{
  "backend_url": "https://api.mai.example.com",
  "mcp_url": "http://maschine-plus.local:3019/mcp",
  "analytics": true,
  "sentry_dsn": "https://prod-key@sentry.example.com/456",
  "log_level": "warn",
  "rate_limit": "100 req/sec per IP"
}
```

---

## Testing Pyramid

```
        /\
       /  \          Manual/E2E Tests
      /    \         (5% of test time)
     /______\
      /    \         Integration Tests
     /      \        (15% of test time)
    /________\
     /      \        Unit Tests
    /        \       (80% of test time)
   /__________\
```

### Unit Tests (80%)
```bash
npm test -- src/components
# 8 test files
# 48+ test cases
# Coverage: 100% (new components)
# Time: < 15 seconds
```

**Test Framework:**
- Vitest (fast, ESM support)
- React Testing Library (accessibility-first)
- jsdom (DOM simulation)

### Integration Tests (15%)
```bash
npm test -- tests/api.test.ts
npm test -- tests/e2e.test.ts
# Backend API contract testing
# Full user flow validation
# Time: 30-60 seconds
```

**Test Framework:**
- Vitest + API mocking
- testcontainers (Docker dependencies)
- Real database snapshots

### E2E Tests (5%)
```bash
# Planned for v1.1
npm run test:e2e
# Cypress or Playwright
# Real browser testing
# Multi-platform (Chrome, Firefox, Safari)
# Time: 2-5 minutes
```

---

## CI/CD Pipeline

### Automated Testing Flow

```
Push to GitHub
    ↓
GitHub Actions Triggered
    ├─ Run lint (oxlint)
    ├─ Run type check (tsc)
    ├─ Run unit tests (vitest)
    ├─ Build frontend (vite)
    ├─ Build Tauri app (all platforms)
    └─ Upload artifacts
         ↓
    All Pass? 
         ├─ YES → Merge eligible (auto on main)
         └─ NO → Notify developer
```

### Pipeline Configuration

```yaml
# .github/workflows/ci.yml
name: CI Pipeline

on:
  push:
    branches: [dev, main]
  pull_request:
    branches: [main]

env:
  CARGO_TERM_COLOR: always

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run lint
  
  type-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run build
  
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm test
      - uses: codecov/codecov-action@v3
  
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - uses: actions-rs/toolchain@v1
      - run: npm ci
      - run: npm run build
      - uses: tauri-apps/tauri-action@v0
```

---

## Test Server Deployment

### Staging Deployment Script

```bash
#!/bin/bash
# deploy-staging.sh

set -e

STAGING_USER=ubuntu
STAGING_HOST=staging.mai.example.com
STAGING_PATH=/opt/mai

echo "🚀 Deploying to staging..."

# Connect and deploy
ssh $STAGING_USER@$STAGING_HOST << 'DEPLOY'
  cd $STAGING_PATH
  
  # Pull latest code
  git fetch origin
  git checkout origin/dev
  
  # Install dependencies
  npm ci --omit=dev
  
  # Build frontend
  npm run build
  
  # Restart services
  pm2 restart mai-backend mai-frontend
  
  # Verify health
  curl -f http://localhost:3000/health || exit 1
  
  echo "✅ Staging deployment successful"
DEPLOY
```

### Production Deployment (Automated)

```yaml
# .github/workflows/deploy-prod.yml
name: Deploy Production

on:
  push:
    tags:
      - 'v*'

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    
    steps:
      - uses: actions/checkout@v3
      
      # Build artifacts
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run build
      
      # Deploy to production
      - name: Deploy to production
        env:
          PROD_HOST: ${{ secrets.PROD_HOST }}
          PROD_USER: ${{ secrets.PROD_USER }}
          PROD_KEY: ${{ secrets.PROD_SSH_KEY }}
        run: |
          mkdir -p ~/.ssh
          echo "$PROD_KEY" > ~/.ssh/id_rsa
          chmod 600 ~/.ssh/id_rsa
          ssh -o StrictHostKeyChecking=no $PROD_USER@$PROD_HOST \
            "cd /opt/mai && git pull origin main && npm ci --omit=dev && npm run build && pm2 restart mai"
      
      # Health check
      - name: Verify deployment
        run: |
          curl -f https://mai.example.com/health || exit 1
```

---

## Monitoring & Observability

### Application Monitoring

```yaml
# Prometheus metrics on /metrics
app_startup_time_ms: 1250
app_memory_usage_mb: 125.5
api_request_duration_ms: 125 (p95)
api_error_rate: 0.001 (0.1%)
pattern_generation_time_ms: 450
hardware_device_polling_latency_ms: 50
```

### Logging Strategy

```bash
# Log levels by environment
Local:   DEBUG
CI:      INFO
Staging: INFO
Prod:    WARN

# Log destinations
Local:   Console + local file
CI:      GitHub Actions console
Staging: CloudWatch + local file
Prod:    CloudWatch + Sentry + centralized logging
```

### Error Tracking

```
Sentry Integration:
├─ Staging: Captures all errors, 100% sample rate
├─ Prod: Captures errors, 10% sample rate
├─ Release tracking: Auto-tagged with git tag
├─ Source maps: Uploaded for symbol resolution
└─ Performance monitoring: Enabled
```

---

## Test Server Hardware Specs

### Staging Server (AWS)
```
Instance Type: t3.medium
vCPU: 2
Memory: 4 GB
Storage: 50 GB gp3
Network: 1 Gbps
Cost: ~$30/month

Operating System: Ubuntu 22.04 LTS
Docker: Installed
Node.js: v18 (via nvm)
PostgreSQL: 14 (optional)
Redis: 7 (optional)
```

### Production Server (AWS)
```
Instance Type: t3.large (minimum 2 instances for HA)
vCPU: 2 × 2 = 4 cores total
Memory: 8 GB × 2 = 16 GB total
Storage: 100 GB gp3 (each)
Network: 1 Gbps (each)
Load Balancer: AWS ALB
Cost: ~$150-200/month

Auto-scaling Group:
  Min: 1 instance
  Desired: 2 instances
  Max: 4 instances (peak hours)

Operating System: Ubuntu 22.04 LTS
Docker: Installed
Node.js: v18 (via nvm)
PM2: Process manager (ecosystem.config.js)
```

---

## Security Testing

### Regular Security Audits

```bash
# Dependency vulnerability scanning
npm audit
# Run weekly, automated via dependabot

# OWASP Top 10 Testing (staging)
1. Injection attacks
2. Broken authentication
3. Sensitive data exposure
4. XML external entities (XXE)
5. Broken access control
6. Security misconfiguration
7. Cross-site scripting (XSS)
8. Insecure deserialization
9. Using components with known vulnerabilities
10. Insufficient logging & monitoring

# Testing tools
- npm audit (dependency scanning)
- SonarQube (code analysis)
- OWASP ZAP (web app scanning)
- Snyk (vulnerability tracking)
```

### Code Signing & Integrity

```bash
# macOS
codesign --verify --verbose=4 MAI.app

# Windows
signtool verify /pa MAI-1.0.0.msi

# Linux
dpkg -i --dry-run mai_1.0.0_amd64.deb
```

---

## Performance Testing

### Load Testing Scenarios

```
Scenario 1: Normal Load
  Concurrent Users: 50
  Duration: 5 minutes
  Expected: <200ms response time (p95)

Scenario 2: Peak Load
  Concurrent Users: 500
  Duration: 10 minutes
  Expected: <500ms response time (p95)

Scenario 3: Stress Test
  Concurrent Users: 2000
  Duration: 5 minutes
  Expected: Graceful degradation, error rate <1%
```

### Tools

```
- Apache JMeter (open source)
- Locust (Python-based)
- k6 (cloud-native)

# Example k6 test
import http from 'k6/http';
import { check } from 'k6';

export let options = {
  vus: 100,
  duration: '30s',
};

export default function () {
  let res = http.get('https://mai.example.com/api/devices');
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response < 500ms': (r) => r.timings.duration < 500,
  });
}
```

---

## Test Data Management

### Seed Data

```json
{
  "patterns": [
    {
      "id": "test-pattern-1",
      "style": "techno",
      "tempo": 120,
      "seed": 12345,
      "grid": [[64, 0, 0, 0, ...], ...]
    }
  ],
  "devices": [
    {
      "id": "test-device-1",
      "name": "Test Maschine Mk3",
      "port": 1,
      "status": "connected"
    }
  ]
}
```

### Database Snapshots

```bash
# Create snapshot (staging)
pg_dump mai_staging > snapshots/mai-baseline.sql

# Reset to baseline
psql mai_staging < snapshots/mai-baseline.sql

# Used for: Consistent test environment, regression testing
```

---

## Checklist: Pre-Release Test Plan

```
ENVIRONMENT SETUP
□ Staging server deployed from dev
□ Production environment verified
□ Monitoring systems operational
□ Logging aggregated and accessible
□ Backup systems configured

FUNCTIONAL TESTING
□ All UI components render correctly
□ All keyboard navigation working
□ All form inputs functional
□ All API endpoints responding
□ Error handling verified
□ Edge cases tested

PLATFORM-SPECIFIC TESTING
□ macOS: Tested on Intel and Apple Silicon
□ Windows: Tested on Windows 10 and 11
□ Linux: Tested on Ubuntu 20.04+ and Fedora

PERFORMANCE TESTING
□ Startup time < 2 seconds
□ Grid rendering < 100ms
□ API response time < 200ms (p95)
□ Memory usage < 300MB
□ No memory leaks detected

SECURITY TESTING
□ No vulnerabilities in dependencies
□ No hardcoded secrets
□ HTTPS enforced
□ Rate limiting configured
□ Input validation verified

ACCESSIBILITY TESTING
□ Keyboard navigation complete
□ Screen reader compatible
□ Color contrast verified
□ Focus indicators visible

DOCUMENTATION
□ Release notes written
□ Installation guide updated
□ Troubleshooting guide ready
□ Support team briefed

SIGN-OFF
□ QA team approval
□ Security review complete
□ Product manager sign-off
□ Ready for production release
```

---

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [AWS Deployment Guide](https://docs.aws.amazon.com/whitepapers/latest/deployment-best-practices/)
- [Vitest Documentation](https://vitest.dev/)
- [Sentry Documentation](https://docs.sentry.io/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)

---

**Next Steps:**
1. Set up AWS infrastructure
2. Configure GitHub Actions workflows
3. Establish monitoring and logging
4. Deploy staging environment
5. Begin QA testing cycle
