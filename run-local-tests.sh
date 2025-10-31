#!/bin/bash

#############################################################################
# Admin Panel Local Testing Script
# 
# This script automates the local testing process:
# 1. Starts Docker containers (PostgreSQL, Redis, etc.)
# 2. Sets up Laravel database
# 3. Starts Laravel server
# 4. Runs Playwright tests
# 5. Opens HTML report
#
# Usage: ./run-local-tests.sh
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
echo "  MAP-HMS Admin Panel - Local Testing"
echo "=============================================================="
echo -e "${NC}"

# Check if we're in the correct directory
if [ ! -f "docker-compose.yml" ]; then
    echo -e "${RED}❌ Error: docker-compose.yml not found${NC}"
    echo "   Please run this script from the project root directory"
    exit 1
fi

#############################################################################
# Step 1: Check Prerequisites
#############################################################################

echo -e "\n${BLUE}📋 Step 1: Checking Prerequisites${NC}"

# Check Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker not found${NC}"
    echo "   Please install Docker Desktop: https://www.docker.com/products/docker-desktop"
    exit 1
fi
echo -e "${GREEN}✅ Docker installed: $(docker --version | head -1)${NC}"

# Check Docker Compose
if ! docker compose version &> /dev/null; then
    echo -e "${RED}❌ Docker Compose not found${NC}"
    echo "   Please install Docker Compose or update Docker Desktop"
    exit 1
fi
echo -e "${GREEN}✅ Docker Compose installed: $(docker compose version | head -1)${NC}"

# Check PHP
if ! command -v php &> /dev/null; then
    echo -e "${RED}❌ PHP not found${NC}"
    echo "   Please install PHP 8.2 or higher"
    exit 1
fi
echo -e "${GREEN}✅ PHP installed: $(php -v | head -1)${NC}"

# Check Composer
if ! command -v composer &> /dev/null; then
    echo -e "${RED}❌ Composer not found${NC}"
    echo "   Please install Composer: https://getcomposer.org"
    exit 1
fi
echo -e "${GREEN}✅ Composer installed: $(composer --version | head -1)${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found${NC}"
    echo "   Please install Node.js: https://nodejs.org"
    exit 1
fi
echo -e "${GREEN}✅ Node.js installed: $(node -v)${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not found${NC}"
    echo "   Please install npm (comes with Node.js)"
    exit 1
fi
echo -e "${GREEN}✅ npm installed: $(npm -v)${NC}"

#############################################################################
# Step 2: Start Docker Services
#############################################################################

echo -e "\n${BLUE}🐳 Step 2: Starting Docker Services${NC}"

# Check if containers are already running
if docker compose ps | grep -q "Up"; then
    echo -e "${YELLOW}⚠️  Some containers already running${NC}"
    read -p "Do you want to restart them? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Restarting containers..."
        docker compose down
        docker compose up -d
    fi
else
    echo "Starting containers..."
    docker compose up -d
fi

echo -e "${YELLOW}⏳ Waiting for PostgreSQL to be ready (30 seconds)...${NC}"
sleep 30

# Check if PostgreSQL is ready
if docker compose ps | grep postgres | grep -q "Up"; then
    echo -e "${GREEN}✅ PostgreSQL is running${NC}"
else
    echo -e "${RED}❌ PostgreSQL failed to start${NC}"
    echo "   Check logs: docker compose logs db"
    exit 1
fi

#############################################################################
# Step 3: Setup Laravel Backend
#############################################################################

echo -e "\n${BLUE}⚙️  Step 3: Setting up Laravel Backend${NC}"

cd api

# Install Composer dependencies (if needed)
if [ ! -d "vendor" ]; then
    echo "Installing Composer dependencies..."
    composer install --no-interaction --prefer-dist
else
    echo -e "${GREEN}✅ Composer dependencies already installed${NC}"
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    php artisan key:generate
else
    echo -e "${GREEN}✅ .env file exists${NC}"
fi

# Run migrations and seed
echo "Running database migrations and seeders..."
php artisan migrate:fresh --seed --force

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Database setup complete${NC}"
else
    echo -e "${RED}❌ Database setup failed${NC}"
    exit 1
fi

# Verify admin user exists
echo "Verifying admin user..."
ADMIN_CHECK=$(php artisan tinker --execute="echo App\Models\User::where('email', 'admin@mapservices.in')->exists() ? 'exists' : 'missing';")

if echo "$ADMIN_CHECK" | grep -q "exists"; then
    echo -e "${GREEN}✅ Admin user exists (admin@mapservices.in)${NC}"
else
    echo -e "${RED}❌ Admin user not found${NC}"
    echo "   Email: admin@mapservices.in"
    echo "   Password: Admin@12345"
    exit 1
fi

#############################################################################
# Step 4: Install Playwright (if needed)
#############################################################################

echo -e "\n${BLUE}🎭 Step 4: Checking Playwright Installation${NC}"

if [ ! -d "node_modules/@playwright" ]; then
    echo "Installing Playwright and browsers..."
    npm install
    npx playwright install
else
    echo -e "${GREEN}✅ Playwright already installed${NC}"
fi

#############################################################################
# Step 5: Start Laravel Server
#############################################################################

echo -e "\n${BLUE}🚀 Step 5: Starting Laravel Server${NC}"

# Kill any existing Laravel server on port 8000
if lsof -i:8000 &> /dev/null; then
    echo -e "${YELLOW}⚠️  Port 8000 is already in use${NC}"
    echo "Killing existing process..."
    kill -9 $(lsof -t -i:8000) 2>/dev/null || true
    sleep 2
fi

# Start Laravel server in background
echo "Starting Laravel on http://localhost:8000..."
php artisan serve > /tmp/laravel-serve.log 2>&1 &
LARAVEL_PID=$!

# Wait for Laravel to be ready
echo -e "${YELLOW}⏳ Waiting for Laravel to start (5 seconds)...${NC}"
sleep 5

# Check if Laravel is responding
if curl -s http://localhost:8000 > /dev/null; then
    echo -e "${GREEN}✅ Laravel server is running (PID: $LARAVEL_PID)${NC}"
else
    echo -e "${RED}❌ Laravel server failed to start${NC}"
    echo "   Check logs: cat /tmp/laravel-serve.log"
    exit 1
fi

#############################################################################
# Step 6: Run Playwright Tests
#############################################################################

echo -e "\n${BLUE}🧪 Step 6: Running Admin Panel Tests${NC}"
echo ""

# Run the tests
npx playwright test tests/e2e/local-admin-comprehensive-test.spec.ts

TEST_EXIT_CODE=$?

#############################################################################
# Step 7: Cleanup and Show Results
#############################################################################

echo -e "\n${BLUE}🧹 Cleaning up...${NC}"

# Kill Laravel server
if [ ! -z "$LARAVEL_PID" ]; then
    kill $LARAVEL_PID 2>/dev/null || true
    echo -e "${GREEN}✅ Laravel server stopped${NC}"
fi

echo ""
echo "=============================================================="
echo -e "${BLUE}📊 Test Results${NC}"
echo "=============================================================="

# Find the latest report
LATEST_HTML=$(ls -t test-results/local-admin-panel/local-test-report-*.html 2>/dev/null | head -1)
LATEST_JSON=$(ls -t test-results/local-admin-panel/local-test-report-*.json 2>/dev/null | head -1)
LATEST_MD=$(ls -t test-results/local-admin-panel/local-test-report-*.md 2>/dev/null | head -1)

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
        EXCEPTIONS=$(jq -r '.summary.exceptions' "$LATEST_JSON")
        
        echo "   ✅ Success:    $SUCCESS/$TOTAL"
        echo "   ❌ 500 Errors: $ERROR_500"
        echo "   ❌ 403 Errors: $ERROR_403"
        echo "   💥 Exceptions: $EXCEPTIONS"
        echo ""
        
        TOTAL_ERRORS=$((ERROR_500 + ERROR_403 + EXCEPTIONS))
        
        if [ $TOTAL_ERRORS -eq 0 ]; then
            echo -e "${GREEN}✅ ALL TESTS PASSED! Ready to deploy to AWS! 🚀${NC}"
        else
            echo -e "${RED}⚠️  ISSUES FOUND! Fix errors before deploying to AWS.${NC}"
            echo ""
            echo "Next steps:"
            echo "  1. Review HTML report: open $LATEST_HTML"
            echo "  2. Check Laravel logs: tail -f storage/logs/laravel.log"
            echo "  3. Fix the issues"
            echo "  4. Run this script again"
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

