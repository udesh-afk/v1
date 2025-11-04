#!/bin/bash

# Production User Journey Test Runner
# Runs comprehensive Playwright tests against production environment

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
ADMIN_PASSWORD="${ADMIN_PASSWORD:-Admin@123}"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  🧪 Production User Journey Test Suite${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check if Playwright is installed
echo -e "${YELLOW}📋 Step 1: Checking Playwright installation${NC}"
if [ ! -d "node_modules/@playwright" ]; then
    echo -e "${RED}  ❌ Playwright not installed${NC}"
    echo "   Installing Playwright..."
    npm install
    npx playwright install
else
    echo -e "${GREEN}  ✅ Playwright installed${NC}"
fi
echo ""

# Check if browsers are installed
echo -e "${YELLOW}📋 Step 2: Checking browser installation${NC}"
if ! npx playwright --version > /dev/null 2>&1; then
    echo -e "${YELLOW}  ⚠️  Browsers may not be installed. Installing...${NC}"
    npx playwright install chromium
else
    echo -e "${GREEN}  ✅ Browsers ready${NC}"
fi
echo ""

# Set environment variables
export PRODUCTION_URL="$PRODUCTION_URL"
export ADMIN_EMAIL="$ADMIN_EMAIL"
export ADMIN_PASSWORD="$ADMIN_PASSWORD"
export BASE_URL="$PRODUCTION_URL"

echo -e "${YELLOW}📋 Step 3: Test Configuration${NC}"
echo "   Production URL: $PRODUCTION_URL"
echo "   Admin Email: $ADMIN_EMAIL"
echo "   Test File: tests/e2e/production-user-journey.spec.ts"
echo ""

# Ask for confirmation in non-CI environments
if [ -z "$CI" ]; then
    echo -e "${YELLOW}⚠️  This will test the PRODUCTION environment${NC}"
    read -p "Continue? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${RED}Test cancelled${NC}"
        exit 1
    fi
fi

# Run tests
echo -e "${YELLOW}🚀 Step 4: Running Production Tests${NC}"
echo ""

npx playwright test tests/e2e/production-user-journey.spec.ts \
    --headed=${HEADED:-false} \
    --workers=1 \
    --timeout=60000

# Check exit code
if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✅ Tests completed successfully!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${YELLOW}📁 Results:${NC}"
    echo "   📄 JSON Report: test-results/production-user-journey/production-test-report-*.json"
    echo "   🌐 HTML Report: test-results/production-user-journey/production-test-report-*.html"
    echo "   📝 MD Report:   test-results/production-user-journey/production-test-report-*.md"
    echo "   📸 Screenshots: test-results/production-user-journey/screenshots/"
    echo ""
    echo -e "${YELLOW}💡 Tip: Open the HTML report to view detailed results${NC}"
else
    echo ""
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${RED}❌ Tests failed! Check the reports for details.${NC}"
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    exit 1
fi

