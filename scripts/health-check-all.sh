#!/bin/bash

# MAP-HMS Health Check Script
# Runs all health checks and alerts on critical failures

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

BASE_URL="https://admin.mapservices.in"
EXIT_CODE=0

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  MAP-HMS Health Check${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check if jq is installed
if ! command -v jq &> /dev/null; then
    echo -e "${YELLOW}⚠️  jq not installed, installing...${NC}"
    brew install jq 2>/dev/null || echo -e "${YELLOW}Please install jq manually${NC}"
fi

# 1. Basic Health Check
echo -e "${YELLOW}1️⃣  Basic Health Check${NC}"
BASIC=$(curl -s "$BASE_URL/health")
echo "$BASIC" | jq . 2>/dev/null || echo "$BASIC"
STATUS=$(echo "$BASIC" | jq -r '.status' 2>/dev/null || echo "unknown")

if [ "$STATUS" == "healthy" ]; then
    echo -e "${GREEN}   ✅ Basic health: OK${NC}"
else
    echo -e "${RED}   ❌ Basic health: FAILED${NC}"
    EXIT_CODE=1
fi
echo ""

# 2. Detailed Health Check
echo -e "${YELLOW}2️⃣  Detailed Health Check${NC}"
DETAILED=$(curl -s "$BASE_URL/health/detailed")
echo "$DETAILED" | jq . 2>/dev/null || echo "$DETAILED"
DETAILED_STATUS=$(echo "$DETAILED" | jq -r '.status' 2>/dev/null || echo "unknown")

if [ "$DETAILED_STATUS" == "healthy" ]; then
    echo -e "${GREEN}   ✅ Detailed health: OK${NC}"
else
    echo -e "${YELLOW}   ⚠️  Detailed health: DEGRADED${NC}"
    EXIT_CODE=1
fi
echo ""

# 3. Admin Panel Check
echo -e "${YELLOW}3️⃣  Admin Panel Health Check${NC}"
ADMIN=$(curl -s "$BASE_URL/health/admin")
echo "$ADMIN" | jq . 2>/dev/null || echo "$ADMIN"
ADMIN_STATUS=$(echo "$ADMIN" | jq -r '.status' 2>/dev/null || echo "unknown")

if [ "$ADMIN_STATUS" == "healthy" ]; then
    echo -e "${GREEN}   ✅ Admin panel: OK${NC}"
else
    echo -e "${RED}   ❌ Admin panel: FAILED${NC}"
    EXIT_CODE=1
fi
echo ""

# 4. FilamentUser Interface Check (CRITICAL)
echo -e "${YELLOW}4️⃣  FilamentUser Interface Check (CRITICAL)${NC}"
FILAMENT=$(curl -s "$BASE_URL/health/filament-user")
echo "$FILAMENT" | jq . 2>/dev/null || echo "$FILAMENT"
FILAMENT_STATUS=$(echo "$FILAMENT" | jq -r '.status' 2>/dev/null || echo "unknown")

if [ "$FILAMENT_STATUS" == "healthy" ]; then
    echo -e "${GREEN}   ✅ FilamentUser: OK${NC}"
else
    echo -e "${RED}   🚨 FilamentUser: CRITICAL FAILURE${NC}"
    echo -e "${RED}   This will cause 403 errors after login!${NC}"
    EXIT_CODE=2
fi
echo ""

# Summary
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
if [ $EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}✅ All health checks passed${NC}"
elif [ $EXIT_CODE -eq 1 ]; then
    echo -e "${YELLOW}⚠️  Some health checks failed${NC}"
else
    echo -e "${RED}🚨 CRITICAL FAILURE DETECTED${NC}"
    echo -e "${RED}   Action required immediately!${NC}"
fi
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

exit $EXIT_CODE


