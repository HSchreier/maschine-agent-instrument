# Git Hooks Setup

**Purpose:** Automatically run all tests, linting, and security checks before allowing pushes to GitHub.

## Installation

```bash
bash .husky/install.sh
```

This will:
1. Install Husky package manager
2. Initialize git hooks in `.husky/` directory
3. Enable pre-push validation

## What Gets Checked Before Each Push?

### Pre-Push Hook (`.husky/pre-push`)

Runs **before** every `git push`:

1. ✅ **Backend Tests** (`pytest`)
   - All tests must pass
   - Coverage check: 70%+ (MVP: 50+ tests)

2. ✅ **Backend Linting** (`flake8`)
   - PEP 8 compliance
   - Max line length: 100

3. ✅ **Backend Type Checking** (`mypy`)
   - Type safety validation
   - Ignores missing imports from untyped libraries

4. ✅ **Backend Security** (`bandit`)
   - OWASP top 10 checks
   - No hardcoded credentials

5. ✅ **Frontend Tests** (`vitest`)
   - All tests must pass
   - Coverage check: 50%+ (MVP: 20+ tests)
   - Skipped if not configured yet

6. ✅ **Frontend Linting** (`oxlint`)
   - React best practices
   - TypeScript strictness
   - Skipped if not configured yet

7. ✅ **Secret Detection** (`gitleaks`)
   - No API keys, credentials, or private data
   - Runs only if `gitleaks` CLI is installed

## If Checks Fail

The push is **blocked** and you'll see:

```
❌ Some checks failed. Push blocked.
📝 Fix the errors above and try again.
```

**Next steps:**
1. Read the error message
2. Fix the issue locally
3. Run the check again: `cd backend && pytest -v`
4. Stage and commit the fix
5. Try `git push` again

## Bypassing Hooks (Emergency Only)

⚠️ **Never use this for normal development.**

If you absolutely need to bypass (not recommended):

```bash
git push --no-verify
```

This skips all pre-push hooks. **Use only for hotfixes with PM/team approval.**

## Local Testing Without Push

Run all checks manually:

```bash
# Backend
cd backend
pytest -v
flake8 app --max-line-length=100
mypy app --ignore-missing-imports
bandit -r app -q
cd ..

# Frontend
cd frontend
bun run test
bunx oxlint .
cd ..
```

## Customizing Hooks

Edit `.husky/pre-push` to add or remove checks.

**Common additions:**
- Prettier code formatting
- Semgrep SAST scanning
- Coverage thresholds
- Custom project rules

## Troubleshooting

### Hooks Not Running

```bash
# Reinitialize
bash .husky/install.sh
```

### Permission Denied

```bash
chmod +x .husky/pre-push
chmod +x .husky/install.sh
```

### Specific Check Failing

**Run the check in isolation:**
```bash
# Example: pytest failing
cd backend
pytest -v --tb=short
```

Then fix and retry.

## CI/CD Integration

**GitHub Actions** (`test.yml`, `security.yml`) runs the same checks:
- Backend tests + linting + type checking
- Frontend tests + linting
- Security scans

**Local hooks + GitHub Actions = confidence your code is clean before merge.**
