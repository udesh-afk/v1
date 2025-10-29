#!/bin/bash

#############################################################################
# Admin Panel AWS Testing Script
# 
# This script runs comprehensive tests on AWS production environment
# 
# Prerequisites:
# - All local tests must pass first!
# - AWS deployment must be complete
# - AWS instance must be running
#
# Usage: ./run-aws-tests.sh
#############################################################################

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "=============================================================="
echo "  MAP-HMS Admin Panel - AWS Production Testing"
echo "=============================================================="
echo -e "${NC}"

# Check if we're in the API directory
if [ ! -f "playwright.config.ts" ]; then
    if [ -d "api" ]; then
        cd api
    else
        echo -e "${RED}❌ Error: Cannot find api directory${NC}"
        exit 1
    fi
fi

#############################################################################
# Step 1: Verify Prerequisites
#############################################################################

echo -e "\n${BLUE}📋 Step 1: Checking Prerequisites${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js installed: $(node -v)${NC}"

# Check Playwright
if [ ! -d "node_modules/@playwright" ]; then
    echo -e "${RED}❌ Playwright not installed${NC}"
    echo "   Run: npm install && npx playwright install"
    exit 1
fi
echo -e "${GREEN}✅ Playwright installed${NC}"

#############################################################################
# Step 2: Verify AWS Availability
#############################################################################

echo -e "\n${BLUE}☁️  Step 2: Verifying AWS Production${NC}"

AWS_URL="https://app.mapservices.in"

# Check if AWS is reachable
echo "Checking AWS health endpoint..."
if curl -sf --max-time 10 "$AWS_URL/health" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ AWS health check passed${NC}"
else
    echo -e "${RED}❌ AWS health check failed${NC}"
    echo "   URL: $AWS_URL/health"
    echo ""
    echo "Possible issues:"
    echo "  1. AWS instance is not running"
    echo "  2. Domain not configured correctly"
    echo "  3. Cloudflare proxy issue"
    echo "  4. Network connectivity problem"
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Check if admin login page loads
echo "Checking AWS admin login page..."
if curl -sf --max-time 10 "$AWS_URL/admin/login" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ AWS admin login page accessible${NC}"
else
    echo -e "${YELLOW}⚠️  AWS admin login page not accessible${NC}"
    echo "   Tests may fail if the page doesn't load"
fi

#############################################################################
# Step 3: Confirm Deployment Status
#############################################################################

echo -e "\n${BLUE}🚀 Step 3: Deployment Confirmation${NC}"
echo ""
echo -e "${YELLOW}⚠️  Important: Before running AWS tests${NC}"
echo "   1. Have you deployed the latest code to AWS?"
echo "   2. Have all local tests passed?"
echo "   3. Is the AWS instance running properly?"
echo ""
read -p "Are all the above confirmed? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "Please complete deployment first:"
    echo "  1. Run local tests: ./run-local-tests.sh"
    echo "  2. Fix any issues"
    echo "  3. Deploy to AWS: git push origin main"
    echo "  4. SSH to AWS and pull changes"
    echo "  5. Run this script again"
    echo ""
    exit 1
fi

#############################################################################
# Step 4: Run AWS Tests
#############################################################################

echo -e "\n${BLUE}🧪 Step 4: Running AWS Production Tests${NC}"
echo ""
echo "Testing URL: $AWS_URL"
echo "This will take 3-5 minutes..."
echo ""

# Run the AWS tests
npx playwright test tests/e2e/aws-admin-comprehensive-test.spec.ts

TEST_EXIT_CODE=$?

#############################################################################
# Step 5: Show Results
#############################################################################

echo ""
echo "=============================================================="
echo -e "${BLUE}📊 AWS Test Results${NC}"
echo "=============================================================="

# Find the latest report
LATEST_HTML=$(ls -t test-results/aws-admin-panel/aws-test-report-*.html 2>/dev/null | head -1)
LATEST_JSON=$(ls -t test-results/aws-admin-panel/aws-test-report-*.json 2>/dev/null | head -1)
LATEST_MD=$(ls -t test-results/aws-admin-panel/aws-test-report-*.md 2>/dev/null | head -1)

if [ -f "$LATEST_HTML" ]; then
    echo -e "${GREEN}✅ Test reports generated:${NC}"
    echo "   📄 JSON:  $LATEST_JSON"
    echo "   🌐 HTML:  $LATEST_HTML"
    echo "   📝 MD:    $LATEST_MD"
    echo ""
    
    # Extract summary from JSON if jq is available
    if command -v jq &> /dev/null && [ -f "$LATEST_JSON" ]; then
        echo -e "${BLUE}Summary:${NC}"
        SUCCESS=$(jq -r '.summary.success' "$LATEST_JSON")
        TOTAL=$(jq -r '.testRun.totalPages' "$LATEST_JSON")
        ERROR_500=$(jq -r '.summary.error_500' "$LATEST_JSON")
        ERROR_403=$(jq -r '.summary.error_403' "$LATEST_JSON")
        ERROR_GATEWAY=$(jq -r '.summary.error_gateway // 0' "$LATEST_JSON")
        EXCEPTIONS=$(jq -r '.summary.exceptions' "$LATEST_JSON")
        AVG_RESPONSE=$(jq -r '.testRun.avgResponseTime' "$LATEST_JSON")
        SLOW_PAGES=$(jq -r '.testRun.slowPages' "$LATEST_JSON")
        
        echo "   ✅ Success:        $SUCCESS/$TOTAL"
        echo "   ❌ 500 Errors:     $ERROR_500"
        echo "   ❌ 403 Errors:     $ERROR_403"
        echo "   🌐 Gateway Errors: $ERROR_GATEWAY"
        echo "   💥 Exceptions:     $EXCEPTIONS"
        echo "   ⏱️  Avg Response:   ${AVG_RESPONSE}ms"
        echo "   🐌 Slow Pages:     $SLOW_PAGES (>3s)"
        echo ""
        
        TOTAL_ERRORS=$((ERROR_500 + ERROR_403 + ERROR_GATEWAY + EXCEPTIONS))
        
        if [ $TOTAL_ERRORS -eq 0 ]; then
            echo -e "${GREEN}=============================================================="
            echo "  ✅ AWS DEPLOYMENT VERIFIED!"
            echo "  All systems operational! 🚀"
            echo "==============================================================${NC}"
        else
            echo -e "${RED}=============================================================="
            echo "  ⚠️  CRITICAL ISSUES FOUND ON AWS!"
            echo "  Immediate action required!"
            echo "==============================================================${NC}"
            echo ""
            echo "Next steps:"
            echo "  1. Review HTML report: open $LATEST_HTML"
            echo "  2. SSH to AWS: ssh -i map-hms-key.pem ec2-user@13.60.92.37"
            echo "  3. Check logs: docker logs map-hms-app --tail 100"
            echo "  4. Fix the issues"
            echo "  5. Redeploy and re-run tests"
        fi
        
        # Check for slow pages
        if [ "$SLOW_PAGES" -gt 0 ]; then
            echo ""
            echo -e "${YELLOW}⚠️  Performance Warning:${NC}"
            echo "   $SLOW_PAGES page(s) are slow (>3 seconds)"
            echo "   Consider optimizing or scaling AWS resources"
        fi
    fi
    
    echo ""
    echo "Opening HTML report in browser..."
    sleep 2
    
    # Try to open the HTML report
    if command -v open &> /dev/null; then
        open "$LATEST_HTML"
    elif command -v xdg-open &> /dev/null; then
        xdg-open "$LATEST_HTML"
    else
        echo "   Please open manually: $LATEST_HTML"
    fi
else
    echo -e "${RED}❌ No test reports found${NC}"
fi

echo ""
echo "=============================================================="
echo -e "${BLUE}📖 For more information, see:${NC}"
echo "   ADMIN_PANEL_TESTING_GUIDE.md"
echo "=============================================================="
echo ""

# Return test exit code
exit $TEST_EXIT_CODE

