#!/bin/bash

echo "🔍 Testing Admin Panel Pages with curl"
echo "========================================"
echo ""

# Get session cookie
echo "🔐 Getting session cookie..."
COOKIE=$(curl -s -c - -X POST https://app.mapservices.in/admin/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --insecure \
  -d "email=admin@mapservices.in&password=Admin@123" 2>/dev/null \
  | grep -i "laravel_session" | awk '{print $NF}')

if [ -z "$COOKIE" ]; then
  echo "❌ Failed to get session cookie"
  exit 1
fi

echo "✅ Session obtained"
echo ""

# Test pages
declare -a PAGES=(
  "Dashboard:/admin"
  "Tenants:/admin/tenants"
  "Campuses:/admin/campuses"  
  "Hostels:/admin/hostels"
  "Students:/admin/students"
)

echo "🧪 Testing Pages:"
echo "----------------"

PASSED=0
FAILED=0

for PAGE_INFO in "${PAGES[@]}"; do
  NAME=$(echo $PAGE_INFO | cut -d: -f1)
  URL=$(echo $PAGE_INFO | cut -d: -f2)
  
  printf "%-20s ... " "$NAME"
  
  HTTP_CODE=$(curl -s -o /tmp/response.html -w "%{http_code}" \
    -H "Cookie: laravel_session=$COOKIE" \
    --insecure \
    "https://app.mapservices.in${URL}" 2>/dev/null)
  
  if [ "$HTTP_CODE" = "200" ]; then
    # Check for error keywords
    if grep -qi "500\|server error\|exception\|403\|forbidden" /tmp/response.html 2>/dev/null; then
      echo "❌ Contains errors"
      FAILED=$((FAILED + 1))
    else
      echo "✅ OK (HTTP $HTTP_CODE)"
      PASSED=$((PASSED + 1))
    fi
  else
    echo "❌ HTTP $HTTP_CODE"
    FAILED=$((FAILED + 1))
  fi
done

echo ""
echo "======================================"
echo "📊 Results: $PASSED passed, $FAILED failed"
echo "======================================"

exit $FAILED
