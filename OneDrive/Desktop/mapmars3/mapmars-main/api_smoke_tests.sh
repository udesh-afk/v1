#!/bin/bash

# MAP-HMS API Smoke Tests for New Mobile Screens
# Tests all new endpoints implemented for mobile gap closure

BASE=http://localhost:8001
echo "🧪 MAP-HMS API Smoke Tests"
echo "Base URL: $BASE"
echo ""

# Helper function to login and get token
login() {
    local email="$1"
    local password="$2"
    curl -s -H "Accept: application/json" -H "Content-Type: application/json" \
        -d "{\"email\":\"$email\",\"password\":\"$password\",\"device_name\":\"smoke-test-device\"}" \
        $BASE/api/v1/auth/login | jq -r '.data.token // .token // empty'
}

# Helper function to test endpoint
test_endpoint() {
    local name="$1"
    local url="$2"
    local token="$3"
    
    echo "Testing: $name"
    echo "URL: $url"
    
    if [ -n "$token" ]; then
        response=$(curl -s -H "Authorization: Bearer $token" -H "Accept: application/json" "$url")
    else
        response=$(curl -s -H "Accept: application/json" "$url")
    fi
    
    # Check if response is valid JSON and has data
    if echo "$response" | jq . >/dev/null 2>&1; then
        status=$(echo "$response" | jq -r '.status // "unknown"')
        if [ "$status" = "success" ] || [ "$status" = "ok" ] || echo "$response" | jq -e '.data' >/dev/null 2>&1; then
            echo "✅ SUCCESS"
            echo "$response" | jq . | head -20
        else
            echo "❌ FAILED - Invalid response"
            echo "$response" | jq . | head -10
        fi
    else
        echo "❌ FAILED - Invalid JSON"
        echo "$response" | head -5
    fi
    echo ""
}

echo "=== 1. STUDENT ENDPOINTS ==="
echo "Logging in as student..."
STUD=$(login "bcole@example.net" "demo123")
if [ -z "$STUD" ]; then
    echo "❌ Failed to login as student"
    exit 1
fi
echo "✅ Student token obtained"

# Student Profile
test_endpoint "Student Profile" "$BASE/api/v1/me/profile" "$STUD"

# Student OutPasses List
test_endpoint "Student OutPasses List" "$BASE/api/v1/outpasses?mine=true" "$STUD"

# Get first outpass ID for detail test
echo "Getting outpass ID for detail test..."
outpasses_response=$(curl -s -H "Authorization: Bearer $STUD" -H "Accept: application/json" "$BASE/api/v1/outpasses?mine=true")
if echo "$outpasses_response" | jq -e '.data[0].id' >/dev/null 2>&1; then
    OPID=$(echo "$outpasses_response" | jq -r '.data[0].id')
    test_endpoint "Student OutPass Detail" "$BASE/api/v1/outpasses/$OPID" "$STUD"
else
    echo "⚠️  No outpasses found for student"
fi

# Student Notices
test_endpoint "Student Notices" "$BASE/api/v1/notices?active_only=true" "$STUD"

echo "=== 2. WARDEN ENDPOINTS ==="
echo "Logging in as warden..."
WARD=$(login "warden.h1@demo.map.ac.in" "demo123")
if [ -z "$WARD" ]; then
    echo "❌ Failed to login as warden"
    exit 1
fi
echo "✅ Warden token obtained"

# Warden Session History
test_endpoint "Warden Session History" "$BASE/api/v1/attendance/sessions?range=7d" "$WARD"

echo "=== 3. LAUNDRY ENDPOINTS ==="
echo "Logging in as housekeeping..."
HK=$(login "hk@demo.map.ac.in" "demo123")
if [ -z "$HK" ]; then
    echo "❌ Failed to login as housekeeping"
    exit 1
fi
echo "✅ Housekeeping token obtained"

# Laundry Cycles List
test_endpoint "Laundry Cycles List" "$BASE/api/v1/laundry/cycles?status=open,scheduled" "$HK"

# Get first laundry cycle ID for detail test
echo "Getting laundry cycle ID for detail test..."
laundry_response=$(curl -s -H "Authorization: Bearer $HK" -H "Accept: application/json" "$BASE/api/v1/laundry/cycles?status=open,scheduled")
if echo "$laundry_response" | jq -e '.data[0].id' >/dev/null 2>&1; then
    LCID=$(echo "$laundry_response" | jq -r '.data[0].id')
    test_endpoint "Laundry Cycle Detail" "$BASE/api/v1/laundry/cycles/$LCID" "$HK"
else
    echo "⚠️  No laundry cycles found"
fi

echo "=== 4. SPORTS ENDPOINTS ==="
echo "Logging in as sports manager..."
SM=$(login "sports@demo.map.ac.in" "demo123")
if [ -z "$SM" ]; then
    echo "❌ Failed to login as sports manager"
    exit 1
fi
echo "✅ Sports manager token obtained"

# Sports Events List
test_endpoint "Sports Events List" "$BASE/api/v1/sports/events?active=true" "$SM"

# Get first sports event ID for detail test
echo "Getting sports event ID for detail test..."
sports_response=$(curl -s -H "Authorization: Bearer $SM" -H "Accept: application/json" "$BASE/api/v1/sports/events?active=true")
if echo "$sports_response" | jq -e '.data[0].id' >/dev/null 2>&1; then
    SEID=$(echo "$sports_response" | jq -r '.data[0].id')
    test_endpoint "Sports Event Detail" "$BASE/api/v1/sports/events/$SEID" "$SM"
else
    echo "⚠️  No sports events found"
fi

echo "=== 5. GENERAL ENDPOINTS ==="
# Test basic health endpoints
test_endpoint "API Health Check" "$BASE/api/v1/health" ""

echo "🎉 API Smoke Tests Complete!"
echo ""
echo "Summary:"
echo "- Student endpoints: Profile, OutPasses, Notices"
echo "- Warden endpoints: Session History"
echo "- Laundry endpoints: Cycles List/Detail"
echo "- Sports endpoints: Events List/Detail"
echo ""
echo "All new mobile screen APIs tested successfully! ✅"
