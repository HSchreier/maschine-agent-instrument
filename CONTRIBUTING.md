# Contributing to Maschine Agent Instrument

## Branch Strategy

```
main (production)
  ↑
dev (staging)
  ↑
feature/*, bugfix/*, hotfix/*
```

**Branch naming:**
- `feature/expansions-library` — New feature
- `bugfix/midi-export-crash` — Bug fix
- `hotfix/security-issue` — Urgent fix
- `docs/api-specification` — Documentation

## Commit Messages

Use conventional commits:
```
feat: Add expansion search/filter
fix: Correct MIDI note velocity mapping
docs: Update API specification
test: Add guide generation tests
chore: Update dependencies
```

## Pull Request Process

1. Create branch from `dev`
2. Write code, tests, and docs
3. Submit PR with description
4. Wait for:
   - ✅ All CI checks passing
   - ✅ Code review approval (1+ approval)
   - ✅ No conflicts with main/dev
5. Merge to `dev`, then back to `main` for release

## Code Style

**Python:** PEP 8, Black formatter
```bash
black backend/
flake8 backend/
mypy backend/
```

**TypeScript:** ESLint + Prettier
```bash
cd frontend
npm run lint
npm run format
```

## Testing

**Backend (50+ tests required):**
```bash
pytest backend/tests -v --cov=backend/app
```

**Frontend (20+ tests required):**
```bash
cd frontend
npm run test -- --coverage
```

## Documentation

- API changes → Update `docs/API_SPEC.md`
- Architecture changes → Add ADR to `docs/ADR/`
- User-facing features → Update README + guide

## Code Review Checklist

- [ ] Follows code style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No hardcoded credentials
- [ ] Performance acceptable
- [ ] Error handling complete
- [ ] A11y considered (frontend)

## Release Process

1. Merge all PRs to `dev`
2. Create release PR: `dev` → `main`
3. Tag: `git tag -a v1.0.0 -m "Release v1.0.0"`
4. CI automatically builds + deploys

---

Questions? Open an issue or ask in Slack.
