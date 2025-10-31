#!/bin/bash

echo "🔐 Testing Complete Login Flow..."
echo ""

# Create a session file
COOKIE_JAR="/tmp/admin_cookies.txt"
rm -f "$COOKIE_JAR"

# Step 1: Get login page and CSRF token
echo "Step 1: Getting login page..."
LOGIN_PAGE=$(curl -s -c "$COOKIE_JAR" https://admin.mapservices.in/admin/login)
CSRF_TOKEN=$(echo "$LOGIN_PAGE" | grep -o 'name="_token" value="[^"]*"' | sed 's/name="_token" value="//;s/"//')

if [ -z "$CSRF_TOKEN" ]; then
    echo "❌ Failed to get CSRF token"
    exit 1
fi
echo "✅ Got CSRF token: ${CSRF_TOKEN:0:20}..."
echo ""

# Step 2: Submit login
echo "Step 2: Submitting login credentials..."
LOGIN_RESPONSE=$(curl -s -b "$COOKIE_JAR" -c "$COOKIE_JAR" -L \
    -X POST https://admin.mapservices.in/admin/login \
    -H "Content-Type: application/x-www-form-urlencoded" \
    -d "email=admin@mapservices.in&password=Admin@123&_token=$CSRF_TOKEN" \
    -w "\nHTTP_CODE:%{http_code}")

HTTP_CODE=$(echo "$LOGIN_RESPONSE" | grep "HTTP_CODE:" | cut -d: -f2)
echo "HTTP Response Code: $HTTP_CODE"
echo ""

# Step 3: Try to access dashboard
echo "Step 3: Accessing admin dashboard..."
DASHBOARD_RESPONSE=$(curl -s -b "$COOKIE_JAR" -L https://admin.mapservices.in/admin -w "\nHTTP_CODE:%{http_code}")
DASHBOARD_HTTP_CODE=$(echo "$DASHBOARD_RESPONSE" | grep "HTTP_CODE:" | cut -d: -f2)

echo "Dashboard HTTP Code: $DASHBOARD_HTTP_CODE"

# Check if we got 403 or success
if echo "$DASHBOARD_RESPONSE" | grep -q "403"; then
    echo "❌ FAIL: Still getting 403 Forbidden"
    echo ""
    echo "Response preview:"
    echo "$DASHBOARD_RESPONSE" | head -20
elif echo "$DASHBOARD_RESPONSE" | grep -q "Filament\|Dashboard\|Admin"; then
    echo "✅ SUCCESS: Admin dashboard is accessible!"
    echo ""
    echo "Response contains Filament/Dashboard content"
else
    echo "⚠️  UNKNOWN: Response doesn't contain 403 or expected content"
    echo ""
    echo "Response preview:"
    echo "$DASHBOARD_RESPONSE" | head -20
fi

# Cleanup
rm -f "$COOKIE_JAR"


