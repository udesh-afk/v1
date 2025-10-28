#!/bin/bash

echo "🔐 Logging in and getting session cookie..."
COOKIE=$(curl -s -c - -X POST https://app.mapservices.in/admin/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "email=admin@mapservices.in&password=Admin@123" \
  | grep laravel_session | awk '{print $7}')

if [ -z "$COOKIE" ]; then
  echo "❌ Failed to get session cookie"
  exit 1
fi

echo "✅ Session cookie obtained"
echo ""

# Pages to test
declare -a PAGES=(
  "Dashboard:/admin"
  "Tenants:/admin/tenants"
  "Campuses:/admin/campuses"
  "Hostels:/admin/hostels"
  "Students:/admin/students"
  "Staff-Management:/admin/staff-managements"
  "Staff-Users:/admin/staff-users"
  "Roles:/admin/roles"
  "Permissions:/admin/permissions"
  "Onboarding-Wizard:/admin/wizard"
)

PASSED=0
FAILED=0

echo "🧪 Testing pages..."
echo ""

for PAGE in "${PAGES[@]}"; do
  NAME=$(echo $PAGE | cut -d: -f1)
  URL=$(echo $PAGE | cut -d: -f2)
  
  echo -n "📄 Testing $NAME... "
  
  HTTP_CODE=$(curl -s -o /tmp/page-response.html -w "%{http_code}" \
    -H "Cookie: laravel_session=$COOKIE" \
    "https://app.mapservices.in${URL}")
  
  if [ "$HTTP_CODE" = "200" ]; then
    # Check for error keywords in response
    if grep -qi "500\|server error\|exception" /tmp/page-response.html; then
      echo "❌ HTTP 200 but contains error"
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
echo "============================================================"
echo "📊 SUMMARY"
echo "============================================================"
echo "✅ Passed: $PASSED/$(( PASSED + FAILED ))"
echo "❌ Failed: $FAILED/$(( PASSED + FAILED ))"

exit $FAILED
