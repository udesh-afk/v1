#!/bin/bash
# Railway Deployment Tester
# Tests the deployed application to verify it's working

cd "$(dirname "$0")/api"

echo "🧪 Railway Deployment Tester"
echo "============================"
echo ""

# Check if deployment exists
if ! railway whoami > /dev/null 2>&1; then
    echo "❌ Not logged in to Railway"
    exit 1
fi

echo "Getting deployment URL..."
DOMAIN=$(railway domain 2>&1 | grep -v "error" | grep -v "No domain" | head -1)

if [ -z "$DOMAIN" ]; then
    echo "❌ No domain found. Deployment might not be complete yet."
    echo ""
    echo "To check deployment status:"
    echo "  railway status"
    echo "  railway open"
    exit 1
fi

echo "✅ Found domain: $DOMAIN"
echo ""

BASE_URL="https://$DOMAIN"

echo "Running health checks..."
echo "======================="
echo ""

# Function to test endpoint
test_endpoint() {
    local url=$1
    local name=$2
    local expected_code=$3
    
    echo -n "Testing $name... "
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$url" --max-time 10 2>/dev/null || echo "000")
    
    if [ "$HTTP_CODE" = "$expected_code" ]; then
        echo "✅ OK (HTTP $HTTP_CODE)"
        return 0
    else
        echo "❌ FAILED (HTTP $HTTP_CODE, expected $expected_code)"
        return 1
    fi
}

PASS=0
FAIL=0

# Test API health endpoint
if test_endpoint "$BASE_URL/api/health" "API Health" "200"; then
    ((PASS++))
else
    ((FAIL++))
fi

# Test Filament admin (should redirect or show login)
if test_endpoint "$BASE_URL/admin" "Filament Admin" "200"; then
    ((PASS++))
else
    ((FAIL++))
fi

# Test Horizon (should require auth)
if test_endpoint "$BASE_URL/horizon" "Horizon Dashboard" "200"; then
    ((PASS++))
else
    ((FAIL++))
fi

# Test root API endpoint
if test_endpoint "$BASE_URL/api" "API Root" "200"; then
    ((PASS++))
else
    ((FAIL++))
fi

echo ""
echo "═══════════════════════════════════════"
echo ""
echo "Test Results: $PASS passed, $FAIL failed"
echo ""

if [ $FAIL -eq 0 ]; then
    echo "🎉 ALL TESTS PASSED!"
    echo ""
    echo "Your application is live and working!"
    echo ""
    echo "🌐 Access Points:"
    echo "   Admin Panel: $BASE_URL/admin"
    echo "   API: $BASE_URL/api"
    echo "   Horizon: $BASE_URL/horizon"
    echo ""
    echo "📱 Update your mobile app with:"
    echo "   API_URL: $BASE_URL/api"
    echo ""
    echo "📋 Next Steps:"
    echo "   1. Open Filament admin: $BASE_URL/admin"
    echo "   2. Run Onboarding Wizard"
    echo "   3. Create your first tenant"
    echo "   4. Import test data"
    echo "   5. Test mobile apps"
    echo ""
    exit 0
else
    echo "⚠️  SOME TESTS FAILED"
    echo ""
    echo "Possible issues:"
    echo "  • Application still starting up (wait 1-2 minutes)"
    echo "  • Database migrations failed"
    echo "  • Environment variables incorrect"
    echo ""
    echo "To debug:"
    echo "  railway logs"
    echo "  railway open"
    echo ""
    echo "To check health:"
    echo "  curl $BASE_URL/api/health"
    echo ""
    exit 1
fi


