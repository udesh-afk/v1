#!/bin/bash

# MAP-HMS Test Runner
# Runs all tests to prevent regression

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  MAP-HMS Test Suite${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

cd ../api

# Run Filament User Interface Tests
echo -e "${YELLOW}🧪 Running Filament User Interface Tests${NC}"
echo "  These tests prevent the 403 error regression..."
php artisan test --filter=FilamentUserInterfaceTest

if [ $? -eq 0 ]; then
    echo -e "${GREEN}  ✅ Filament interface tests passed${NC}"
else
    echo -e "${RED}  ❌ Filament interface tests failed${NC}"
    exit 1
fi
echo ""

# Run Admin Panel Access Tests
echo -e "${YELLOW}🧪 Running Admin Panel Access Tests${NC}"
echo "  Testing authorization and access control..."
php artisan test --filter=AdminPanelAccessTest

if [ $? -eq 0 ]; then
    echo -e "${GREEN}  ✅ Admin panel access tests passed${NC}"
else
    echo -e "${RED}  ❌ Admin panel access tests failed${NC}"
    exit 1
fi
echo ""

# Run All Tests
echo -e "${YELLOW}🧪 Running Full Test Suite${NC}"
php artisan test

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✅ All tests passed!${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    exit 0
else
    echo ""
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${RED}❌ Some tests failed${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    exit 1
fi


