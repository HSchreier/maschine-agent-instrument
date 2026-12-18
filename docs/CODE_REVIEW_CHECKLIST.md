# Code Review Checklist: Maschine Agent Instrument

**Use this checklist for every PR review before merging to `dev`.**

---

## Quick Check (Before Deep Review)

- [ ] All GitHub CI/CD checks ✅ passing
- [ ] Local pre-push hooks passed (commit message mentions it)
- [ ] No merge conflicts with `dev`
- [ ] Commit messages follow conventional format (`feat:`, `fix:`, `test:`, etc.)
- [ ] PR description explains WHAT and WHY (not just the code diff)

---

## Architecture & Design

- [ ] Components are small and focused (<200 lines each)
- [ ] State management is simple (hooks + Context, not over-engineered)
- [ ] No prop drilling (use Context for shared state across 3+ components)
- [ ] Business logic separated from UI (services ≠ components)
- [ ] No circular dependencies (import graph acyclic)
- [ ] API contracts match `docs/API_SPEC.md` exactly
- [ ] Response models match Pydantic definitions

---

## Frontend (React + TypeScript)

### Rendering & Performance
- [ ] `useMemo` on expensive computations
- [ ] `React.memo` on child components if parents re-render often
- [ ] No re-renders on every keystroke (debounce if needed)
- [ ] Virtual scrolling for lists >50 items
- [ ] Images compressed and lazy-loaded
- [ ] No inline styles (use CSS classes + design tokens)

### React Best Practices
- [ ] No `any` types (proper TypeScript)
- [ ] Hook dependencies list is complete (eslint-plugin-react-hooks)
- [ ] No state in loops or conditionals
- [ ] Keys on list items are stable (not array index)
- [ ] `useEffect` cleanup functions return () => ... if needed
- [ ] No hardcoded values (use constants or config)

### UI/UX & Accessibility
- [ ] Responsive design tested (desktop, tablet, mobile)
- [ ] Keyboard navigation works (Tab, Enter, Escape, Arrow keys)
- [ ] ARIA labels on interactive elements
- [ ] Focus indicators visible
- [ ] Color contrast ≥ 4.5:1 for text
- [ ] Touch targets ≥ 44px on mobile
- [ ] Loading states show feedback (spinner, disabled state)
- [ ] Error messages are user-friendly (not stack traces)
- [ ] Form inputs have labels and validation messages

### Type Safety
- [ ] No `any` types
- [ ] Props properly typed (not spreading `...rest`)
- [ ] Return types on all functions
- [ ] Type imports separate: `import type { Props }`

---

## Backend (Python + FastAPI)

### Code Quality
- [ ] `flake8` passes (PEP 8 compliance)
- [ ] `mypy` passes (type safety)
- [ ] `bandit` passes (security scan)
- [ ] No hardcoded values (use constants)
- [ ] No dead code (deleted unused functions/files)
- [ ] Error messages are specific (not generic "error")

### Input Validation
- [ ] Pydantic models on all endpoints
- [ ] Type hints on all functions: `def foo(x: int) -> str:`
- [ ] Input ranges validated (tempo 20-300, etc.)
- [ ] Enums used for fixed choices (not strings)
- [ ] None/null cases handled explicitly

### Error Handling
- [ ] No bare `except:` (catch specific exceptions)
- [ ] HTTPException returns appropriate status codes (400, 404, 500)
- [ ] Error messages don't leak internal details
- [ ] Logging doesn't spam (only errors/warnings, not debug)
- [ ] Timeouts set on external operations

### Performance & Scaling
- [ ] No O(n²) algorithms
- [ ] Data loaded once at startup if static (cached)
- [ ] Pattern generation < 2 seconds
- [ ] API responses < 500ms
- [ ] No unbounded loops

### Security
- [ ] No SQL injection (N/A for MVP, but pattern-ready)
- [ ] No hardcoded secrets (use env vars)
- [ ] Input validation whitelists, doesn't blacklist
- [ ] No arbitrary file I/O (paths validated)
- [ ] CORS only allows `tauri://localhost` + dev port
- [ ] Sensitive operations logged but not to stdout

---

## Testing

### Unit Tests
- [ ] Business logic covered (algorithms, utils)
- [ ] Edge cases tested (boundaries, invalid inputs, None/null)
- [ ] Error scenarios tested (exception paths)
- [ ] Tests are deterministic (no randomness, no sleeps)
- [ ] Test names describe what they test

### Integration Tests
- [ ] API contracts verified (request/response match spec)
- [ ] Multiple components work together
- [ ] Error responses have correct status codes
- [ ] Validation errors are caught

### Test Coverage
- [ ] Backend ≥ 70% (MVP: 50+ tests)
- [ ] Frontend ≥ 50% (MVP: 20+ tests)
- [ ] Critical paths fully covered
- [ ] No untested branches

---

## Desktop-Specific

### Window & Layout
- [ ] Window resizable (responsive layouts)
- [ ] No hardcoded pixel dimensions
- [ ] Works at all viewport sizes
- [ ] Text doesn't overflow containers
- [ ] Mobile view tested on small screens

### Keyboard & Mouse
- [ ] Keyboard-only navigation possible
- [ ] Mouse actions work (hover, click, drag)
- [ ] Touch on mobile (not just hover)
- [ ] Tab order logical (top-to-bottom, left-to-right)
- [ ] Escape key closes modals/dialogs

### Process & Lifecycle
- [ ] Backend sidecar spawns on app start
- [ ] Backend killed when window closes
- [ ] Error if sidecar fails (shown to user)
- [ ] Graceful degradation if backend slow
- [ ] Reconnect logic if backend crashes

### Bundle & Distribution
- [ ] App bundle size reasonable (<150MB)
- [ ] No external CDNs (all deps bundled)
- [ ] Code signing ready (ad-hoc for dev)
- [ ] Works offline (no network required)

---

## Security

- [ ] No `dangerouslySetInnerHTML` without sanitizing
- [ ] No hardcoded secrets (API keys, tokens, URLs)
- [ ] All inputs validated
- [ ] Errors don't leak internal info
- [ ] Dependencies scanned for vulnerabilities
- [ ] No eval() or similar code execution
- [ ] No arbitrary file operations
- [ ] CORS properly configured

---

## Documentation

- [ ] Code comments explain WHY, not WHAT
- [ ] Function signatures have type hints
- [ ] Complex logic has comments
- [ ] No dead commented-out code
- [ ] API changes → `docs/API_SPEC.md` updated
- [ ] Architecture changes → documented in commit message
- [ ] User-facing changes → `README.md` updated
- [ ] Git commit message is clear and conventional

---

## Git & Process

- [ ] Branch name follows convention: `feature/x`, `bugfix/x`, `docs/x`
- [ ] No commits with generic messages ("fix", "update")
- [ ] Commits use conventional format:
  - `feat:` new feature
  - `fix:` bug fix
  - `test:` tests
  - `docs:` documentation
  - `refactor:` code cleanup (no behavior change)
  - `perf:` performance improvement
  - `chore:` dependencies, tooling

- [ ] No rebase of already-pushed commits (force-push not allowed)
- [ ] Rebased on latest `dev` (no merge commits)
- [ ] No sensitive data in commits (secrets, passwords, tokens)

---

## Final Approval

**A PR is APPROVED if:**

✅ All checkboxes above are checked  
✅ All CI/CD checks passing  
✅ Local pre-push hooks passed  
✅ Reviewer verified code quality  
✅ No critical issues found  
✅ Code follows patterns from memory + existing code  

**Common reasons to REQUEST CHANGES:**

❌ Type errors or missing types  
❌ Hardcoded secrets or credentials  
❌ Missing error handling  
❌ Performance issues (janky UI, >2s generation)  
❌ Accessibility issues  
❌ Test coverage < targets  
❌ Security vulnerabilities  
❌ Code style inconsistencies  
❌ Documentation missing  

---

## Questions to Ask Reviewer

**Before approving, ask yourself:**

1. **Is this code I'd be comfortable shipping?** (quality threshold)
2. **Could I maintain this code in 6 months?** (clarity + documentation)
3. **Does this follow patterns from memory + existing code?** (consistency)
4. **Are edge cases handled?** (robustness)
5. **Is performance acceptable?** (no janky UI, <2s operations)
6. **Is this secure?** (no exploits, proper validation)
7. **Are tests comprehensive?** (coverage + edge cases)
8. **Is error handling graceful?** (user-friendly messages)

If any answer is "no", request changes.

---

## Reviewer Sign-Off

```
Reviewed by: [name]
Date: [date]
Status: ✅ APPROVED
Issues found: [0 | number]
```

Example:
```
Reviewed by: Claude
Date: 2026-12-20
Status: ✅ APPROVED
Issues found: 0
Comments: Code is clean, tests comprehensive, follows all desktop best practices.
```
