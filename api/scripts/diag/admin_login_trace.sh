#!/bin/bash

# Admin Login Trace Script
# Purpose: Reproduce exact failure to detect session not sticking vs auth denied
# Usage: ./admin_login_trace.sh

set -e

# Configuration
DEPLOY_URL="${DEPLOY_URL:-https://admin.mapservices.in}"
EMAIL="${ADMIN_EMAIL:-admin@mapservices.in}"
PASSWORD="${ADMIN_PASSWORD:-admin123}"
COOKIE_FILE="/tmp/admin_cookies.txt"
LOG_FILE="/tmp/admin_trace.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🔍 Admin Login Trace Script${NC}"
echo "=================================="
echo "Deploy URL: $DEPLOY_URL"
echo "Email: $EMAIL"
echo "Cookie File: $COOKIE_FILE"
echo "Log File: $LOG_FILE"
echo ""

# Clean up previous run
rm -f "$COOKIE_FILE" "$LOG_FILE"

# Step A: GET /admin/login and save cookies
echo -e "${YELLOW}Step A: Accessing login page...${NC}"
LOGIN_RESPONSE=$(curl -s -v -c "$COOKIE_FILE" -b "$COOKIE_FILE" \
    -H "User-Agent: Admin403Tracer/1.0" \
    "$DEPLOY_URL/admin/login" 2>&1)

echo "Login page response:"
echo "$LOGIN_RESPONSE" | grep -E "(HTTP/|Set-Cookie:|Location:|<title>)" | head -10

# Extract CSRF token from the response
CSRF_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o 'name="csrf-token" content="[^"]*"' | sed 's/name="csrf-token" content="\([^"]*\)"/\1/')

if [ -z "$CSRF_TOKEN" ]; then
    echo -e "${RED}❌ Could not extract CSRF token${NC}"
    exit 1
fi

echo -e "${GREEN}✅ CSRF Token extracted: ${CSRF_TOKEN:0:20}...${NC}"

# Step B: Submit login form
echo -e "${YELLOW}Step B: Submitting login form...${NC}"
LOGIN_SUBMIT_RESPONSE=$(curl -s -v -c "$COOKIE_FILE" -b "$COOKIE_FILE" \
    -H "User-Agent: Admin403Tracer/1.0" \
    -H "Content-Type: application/x-www-form-urlencoded" \
    -H "X-CSRF-TOKEN: $CSRF_TOKEN" \
    -d "email=$EMAIL&password=$PASSWORD&_token=$CSRF_TOKEN" \
    -X POST "$DEPLOY_URL/admin/login" 2>&1)

echo "Login submit response:"
echo "$LOGIN_SUBMIT_RESPONSE" | grep -E "(HTTP/|Set-Cookie:|Location:|<title>)" | head -10

# Check if login was successful (look for redirect to /admin)
if echo "$LOGIN_SUBMIT_RESPONSE" | grep -q "Location:.*admin"; then
    echo -e "${GREEN}✅ Login appears successful - redirect detected${NC}"
else
    echo -e "${RED}❌ Login may have failed - no redirect detected${NC}"
fi

# Step C: GET /admin with saved cookies
echo -e "${YELLOW}Step C: Accessing admin dashboard...${NC}"
ADMIN_RESPONSE=$(curl -s -v -c "$COOKIE_FILE" -b "$COOKIE_FILE" \
    -H "User-Agent: Admin403Tracer/1.0" \
    "$DEPLOY_URL/admin" 2>&1)

echo "Admin dashboard response:"
echo "$ADMIN_RESPONSE" | grep -E "(HTTP/|Set-Cookie:|Location:|<title>)" | head -10

# Extract final status code
FINAL_STATUS=$(echo "$ADMIN_RESPONSE" | grep -o "HTTP/[0-9.]* [0-9]*" | tail -1 | awk '{print $2}')

echo ""
echo "=================================="
echo -e "${YELLOW}📊 FINAL RESULTS${NC}"
echo "=================================="
echo "Final Status Code: $FINAL_STATUS"

if [ "$FINAL_STATUS" = "200" ]; then
    echo -e "${GREEN}✅ SUCCESS: Admin dashboard accessible${NC}"
elif [ "$FINAL_STATUS" = "403" ]; then
    echo -e "${RED}❌ FAILURE: 403 Forbidden - Access denied${NC}"
elif [ "$FINAL_STATUS" = "401" ]; then
    echo -e "${RED}❌ FAILURE: 401 Unauthorized - Authentication failed${NC}"
elif [ "$FINAL_STATUS" = "419" ]; then
    echo -e "${RED}❌ FAILURE: 419 CSRF Token Mismatch${NC}"
else
    echo -e "${YELLOW}⚠️  UNKNOWN: Status code $FINAL_STATUS${NC}"
fi

# Check cookie security settings
echo ""
echo -e "${YELLOW}🍪 Cookie Analysis${NC}"
echo "=================================="
if [ -f "$COOKIE_FILE" ]; then
    echo "Cookies saved:"
    cat "$COOKIE_FILE" | grep -v "^#" | grep -v "^$"
    
    # Check for Secure flag
    if cat "$COOKIE_FILE" | grep -q "Secure"; then
        echo -e "${GREEN}✅ Secure flag present${NC}"
    else
        echo -e "${RED}❌ Secure flag missing${NC}"
    fi
    
    # Check domain
    DOMAIN=$(cat "$COOKIE_FILE" | grep -v "^#" | grep -v "^$" | head -1 | awk '{print $6}')
    if [ -n "$DOMAIN" ]; then
        echo "Cookie domain: $DOMAIN"
    fi
else
    echo -e "${RED}❌ No cookies file found${NC}"
fi

# Save full trace to log file
echo ""
echo "Saving full trace to: $LOG_FILE"
{
    echo "=== ADMIN LOGIN TRACE ==="
    echo "Timestamp: $(date)"
    echo "URL: $DEPLOY_URL"
    echo "Email: $EMAIL"
    echo ""
    echo "=== STEP A: LOGIN PAGE ==="
    echo "$LOGIN_RESPONSE"
    echo ""
    echo "=== STEP B: LOGIN SUBMIT ==="
    echo "$LOGIN_SUBMIT_RESPONSE"
    echo ""
    echo "=== STEP C: ADMIN DASHBOARD ==="
    echo "$ADMIN_RESPONSE"
} > "$LOG_FILE"

echo -e "${GREEN}✅ Trace complete. Check $LOG_FILE for full details.${NC}"



