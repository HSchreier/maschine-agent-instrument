#!/bin/bash
# Pre-push testing suite for Maschine Agent Instrument
# Run this before pushing to GitHub to catch issues locally
# Usage: ./pre-push-test.sh

set -e

PROJECT_ROOT="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$PROJECT_ROOT"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
TESTS_PASSED=0
TESTS_FAILED=0

echo "==============================================="
echo "🚀 MASCHINE AGENT INSTRUMENT - PRE-PUSH TEST"
echo "==============================================="
echo ""

# ============================================================
# 1. VERIFY VERSIONS
# ============================================================
echo "📋 STEP 1: Verify Tool Versions"
echo "------"

# Initialize version managers
eval "$(pyenv init --path)" 2>/dev/null || true
eval "$(pyenv init -)" 2>/dev/null || true

NODE_VERSION=$(node --version 2>/dev/null || echo "MISSING")
PYTHON_VERSION=$(python --version 2>/dev/null || echo "MISSING")
RUST_VERSION=$(rustc --version 2>/dev/null | awk '{print $2}' || echo "MISSING")
BUN_VERSION=$(bun --version 2>/dev/null || echo "MISSING")

echo "Node:   $NODE_VERSION (required: v22.23.5)"
echo "Python: $PYTHON_VERSION (required: 3.11.9)"
echo "Rust:   $RUST_VERSION (required: 1.100.1)"
echo "Bun:    $BUN_VERSION (required: >=1.0.0)"

# Check critical versions
if [[ ! "$NODE_VERSION" =~ "22.23.5" ]]; then
  echo -e "${RED}❌ Node version mismatch${NC}"
  TESTS_FAILED=$((TESTS_FAILED + 1))
else
  echo -e "${GREEN}✅ Node version OK${NC}"
  TESTS_PASSED=$((TESTS_PASSED + 1))
fi

if [[ ! "$PYTHON_VERSION" =~ "3.11.9" ]]; then
  echo -e "${RED}❌ Python version mismatch${NC}"
  cd backend && pyenv local 3.11.9 2>/dev/null || true && cd ..
  PYTHON_VERSION=$(python --version 2>/dev/null || echo "MISSING")
  echo "   Re-loaded Python: $PYTHON_VERSION"
  if [[ ! "$PYTHON_VERSION" =~ "3.11.9" ]]; then
    TESTS_FAILED=$((TESTS_FAILED + 1))
  else
    TESTS_PASSED=$((TESTS_PASSED + 1))
  fi
else
  echo -e "${GREEN}✅ Python version OK${NC}"
  TESTS_PASSED=$((TESTS_PASSED + 1))
fi

echo ""

# ============================================================
# 2. SETUP ENVIRONMENT
# ============================================================
echo "🔧 STEP 2: Setup Environment"
echo "------"

# Backend venv
if [ ! -d "backend/venv" ]; then
  echo "Creating Python venv..."
  cd backend
  python -m venv venv
  cd ..
fi

cd backend
source venv/bin/activate
cd ..

echo "Installing backend dependencies..."
cd backend
pip install -q -r requirements-test.txt 2>/dev/null || {
  echo -e "${RED}❌ Failed to install backend dependencies${NC}"
  TESTS_FAILED=$((TESTS_FAILED + 1))
  exit 1
}
echo -e "${GREEN}✅ Backend dependencies installed${NC}"
TESTS_PASSED=$((TESTS_PASSED + 1))
cd ..

echo "Installing frontend dependencies..."
cd frontend
bun install --frozen-lockfile >/dev/null 2>&1 || {
  echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
  TESTS_FAILED=$((TESTS_FAILED + 1))
  exit 1
}
echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
TESTS_PASSED=$((TESTS_PASSED + 1))
cd ..

echo ""

# ============================================================
# 3. BACKEND TESTS
# ============================================================
echo "🧪 STEP 3: Backend Tests (72 tests)"
echo "------"

cd backend
source venv/bin/activate

if python -m pytest tests -v --tb=short -q >/tmp/backend_tests.log 2>&1; then
  TEST_COUNT=$(grep -c "PASSED" /tmp/backend_tests.log || echo "0")
  echo -e "${GREEN}✅ All backend tests passed ($TEST_COUNT tests)${NC}"
  TESTS_PASSED=$((TESTS_PASSED + 1))
else
  echo -e "${RED}❌ Backend tests failed${NC}"
  tail -20 /tmp/backend_tests.log
  TESTS_FAILED=$((TESTS_FAILED + 1))
fi

cd ..
echo ""

# ============================================================
# 4. BACKEND TYPE CHECK
# ============================================================
echo "🔍 STEP 4: Backend Type Check (mypy)"
echo "------"

cd backend
source venv/bin/activate

if mypy app --ignore-missing-imports >/tmp/mypy.log 2>&1; then
  echo -e "${GREEN}✅ Type check passed${NC}"
  TESTS_PASSED=$((TESTS_PASSED + 1))
else
  ERRORS=$(grep "error:" /tmp/mypy.log | wc -l)
  if [ "$ERRORS" -gt 0 ]; then
    echo -e "${YELLOW}⚠️  Type check warnings ($ERRORS errors)${NC}"
    head -10 /tmp/mypy.log
    TESTS_FAILED=$((TESTS_FAILED + 1))
  else
    echo -e "${GREEN}✅ Type check passed${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
  fi
fi

cd ..
echo ""

# ============================================================
# 5. BACKEND LINTING
# ============================================================
echo "📝 STEP 5: Backend Linting (flake8)"
echo "------"

cd backend
source venv/bin/activate

if flake8 app --count --select=E9,F63,F7,F82 --show-source --statistics >/tmp/flake8_crit.log 2>&1; then
  CRIT_ERRORS=$(wc -l < /tmp/flake8_crit.log)
  if [ "$CRIT_ERRORS" -eq 0 ]; then
    echo -e "${GREEN}✅ No critical lint errors${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
  else
    echo -e "${RED}❌ Critical lint errors found${NC}"
    cat /tmp/flake8_crit.log
    TESTS_FAILED=$((TESTS_FAILED + 1))
  fi
else
  echo -e "${RED}❌ Lint check failed${NC}"
  TESTS_FAILED=$((TESTS_FAILED + 1))
fi

cd ..
echo ""

# ============================================================
# 6. FRONTEND LINTING
# ============================================================
echo "📝 STEP 6: Frontend Linting (oxlint/ESLint)"
echo "------"

cd frontend

if bun run lint >/tmp/frontend_lint.log 2>&1; then
  WARNINGS=$(grep -c "warning" /tmp/frontend_lint.log || echo "0")
  if [ "$WARNINGS" -eq 0 ]; then
    echo -e "${GREEN}✅ No lint warnings${NC}"
    TESTS_PASSED=$((TESTS_PASSED + 1))
  else
    echo -e "${YELLOW}⚠️  Lint warnings found ($WARNINGS)${NC}"
    head -5 /tmp/frontend_lint.log
    TESTS_PASSED=$((TESTS_PASSED + 1))
  fi
else
  echo -e "${RED}❌ Frontend lint failed${NC}"
  tail -10 /tmp/frontend_lint.log
  TESTS_FAILED=$((TESTS_FAILED + 1))
fi

cd ..
echo ""

# ============================================================
# 7. FRONTEND TYPE CHECK
# ============================================================
echo "🔍 STEP 7: Frontend Type Check (TypeScript)"
echo "------"

cd frontend

if bun run type-check >/tmp/tsc.log 2>&1; then
  echo -e "${GREEN}✅ Type check passed${NC}"
  TESTS_PASSED=$((TESTS_PASSED + 1))
else
  echo -e "${RED}❌ Type check failed${NC}"
  cat /tmp/tsc.log
  TESTS_FAILED=$((TESTS_FAILED + 1))
fi

cd ..
echo ""

# ============================================================
# SUMMARY
# ============================================================
echo "==============================================="
echo "📊 TEST SUMMARY"
echo "==============================================="
echo -e "${GREEN}✅ Passed: $TESTS_PASSED${NC}"
echo -e "${RED}❌ Failed: $TESTS_FAILED${NC}"
echo ""

if [ "$TESTS_FAILED" -eq 0 ]; then
  echo -e "${GREEN}🎉 ALL PRE-PUSH TESTS PASSED!${NC}"
  echo "Safe to push to GitHub."
  echo ""
  exit 0
else
  echo -e "${RED}❌ SOME TESTS FAILED${NC}"
  echo "Fix issues before pushing to GitHub."
  echo ""
  exit 1
fi
