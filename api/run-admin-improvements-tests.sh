#!/bin/bash

# Run Playwright Tests for All 12 Admin Panel Improvements
# Tests all improvements against production environment

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
PRODUCTION_URL="${PRODUCTION_URL:-https://admin.mapservices.in}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@mapservices.in}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-Admin@12345}"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  🧪 Running Playwright Tests - All 12 Improvements${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${YELLOW}📋 Test Configuration:${NC}"
echo "   Production URL: $PRODUCTION_URL"
echo "   Admin Email: $ADMIN_EMAIL"
echo "   Test File: tests/e2e/admin-panel-all-12-improvements.spec.ts"
echo ""

# Set environment variables
export PRODUCTION_URL="$PRODUCTION_URL"
export ADMIN_EMAIL="$ADMIN_EMAIL"
export ADMIN_PASSWORD="$ADMIN_PASSWORD"
export BASE_URL="$PRODUCTION_URL"

# Check if Playwright is installed
if [ ! -d "node_modules/@playwright" ]; then
    echo -e "${YELLOW}📦 Installing Playwright...${NC}"
    npm install
    npx playwright install chromium
fi

# Create test results directory
mkdir -p test-results

# Run tests
echo -e "${YELLOW}🚀 Running Production Tests${NC}"
echo ""

if [ "$HEADED" = "true" ]; then
    npx playwright test tests/e2e/admin-panel-all-12-improvements.spec.ts \
        --headed \
        --workers=1 \
        --timeout=60000 \
        --reporter=list,html
else
    npx playwright test tests/e2e/admin-panel-all-12-improvements.spec.ts \
        --workers=1 \
        --timeout=60000 \
        --reporter=list,html
fi

# Check exit code
if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✅ All Tests Passed!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${YELLOW}📁 Results:${NC}"
    echo "   📸 Screenshots: test-results/admin-panel-*.png"
    echo "   🌐 HTML Report: playwright-report/index.html"
    echo ""
    echo -e "${YELLOW}💡 Tip: Open the HTML report to view detailed results${NC}"
else
    echo ""
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${RED}❌ Some Tests Failed!${NC}"
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${YELLOW}📁 Check Results:${NC}"
    echo "   📸 Screenshots: test-results/admin-panel-*.png"
    echo "   🌐 HTML Report: playwright-report/index.html"
    exit 1
fi

