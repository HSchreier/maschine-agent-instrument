#!/bin/bash
set -e

echo "🧪 COMPREHENSIVE PRE-PUSH TEST SUITE"
echo "===================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

FRONTEND_PASS=0
BACKEND_PASS=0
FAIL_COUNT=0

# Frontend Tests
echo -e "${YELLOW}📦 Running Frontend Tests...${NC}"
cd frontend
if timeout 120 npm test 2>&1 | tee /tmp/frontend_test.log; then
    echo -e "${GREEN}✅ Frontend Tests: PASSED${NC}"
    FRONTEND_PASS=1
else
    echo -e "${RED}❌ Frontend Tests: FAILED${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi
cd ..
echo ""

# Backend Tests
echo -e "${YELLOW}🔧 Running Backend Tests...${NC}"
if source backend/venv/bin/activate && timeout 120 python -m pytest backend/ --tb=short 2>&1 | tee /tmp/backend_test.log; then
    echo -e "${GREEN}✅ Backend Tests: PASSED${NC}"
    BACKEND_PASS=1
else
    echo -e "${RED}❌ Backend Tests: FAILED${NC}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
fi
echo ""

# Summary
echo "===================================="
echo "TEST SUMMARY"
echo "===================================="
if [ $FRONTEND_PASS -eq 1 ]; then
    echo -e "${GREEN}✅ Frontend: PASS${NC}"
else
    echo -e "${RED}❌ Frontend: FAIL${NC}"
fi

if [ $BACKEND_PASS -eq 1 ]; then
    echo -e "${GREEN}✅ Backend: PASS${NC}"
else
    echo -e "${RED}❌ Backend: FAIL${NC}"
fi
echo ""

if [ $FAIL_COUNT -eq 0 ]; then
    echo -e "${GREEN}🎉 ALL TESTS GREEN - SAFE TO PUSH 🎉${NC}"
    exit 0
else
    echo -e "${RED}❌ $FAIL_COUNT TEST SUITE(S) FAILED - FIX BEFORE PUSHING${NC}"
    exit 1
fi
