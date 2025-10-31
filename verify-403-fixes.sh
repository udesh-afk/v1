#!/bin/bash

################################################################################
# MAP HMS - Verification Script for 403/500 Error Fixes
# 
# This script verifies that all fixes have been applied correctly on AWS
#
# Usage: ./verify-403-fixes.sh
################################################################################

set -e  # Exit on error

echo "╔════════════════════════════════════════════════════════════════════════╗"
echo "║         MAP HMS - 403/500 Error Fixes Verification                    ║"
echo "╚════════════════════════════════════════════════════════════════════════╝"
echo ""

# Configuration
AWS_HOST="13.60.92.37"
SSH_KEY="map-hms-key.pem"
CONTAINER="map-hms-app"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PASS=0
FAIL=0

log_test() {
    echo -e "${BLUE}[TEST]${NC} $1"
}

log_pass() {
    echo -e "${GREEN}[PASS]${NC} $1"
    ((PASS++))
}

log_fail() {
    echo -e "${RED}[FAIL]${NC} $1"
    ((FAIL++))
}

log_info() {
    echo -e "${YELLOW}[INFO]${NC} $1"
}

# Check SSH key exists
if [ ! -f "$SSH_KEY" ]; then
    log_fail "SSH key not found: $SSH_KEY"
    exit 1
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test Suite 1: Database Configuration"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test 1: Database connection
log_test "Checking database connection type..."
DB_CONN=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo config('database.default');\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$DB_CONN" = "pgsql" ]; then
    log_pass "Database connection is PostgreSQL"
else
    log_fail "Database connection is $DB_CONN (expected: pgsql)"
fi

# Test 2: Role model connection
log_test "Checking Role model database connection..."
ROLE_CONN=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"
\\\$role = new \\App\\Models\\Role();
\\\$conn = \\\$role->getConnectionName();
echo \\\$conn ?? 'default';
\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$ROLE_CONN" = "default" ] || [ "$ROLE_CONN" = "" ]; then
    log_pass "Role model uses default connection"
else
    log_fail "Role model uses '$ROLE_CONN' connection (expected: default/null)"
fi

# Test 3: Permission model connection
log_test "Checking Permission model database connection..."
PERM_CONN=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"
\\\$perm = new \\App\\Models\\Permission();
\\\$conn = \\\$perm->getConnectionName();
echo \\\$conn ?? 'default';
\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$PERM_CONN" = "default" ] || [ "$PERM_CONN" = "" ]; then
    log_pass "Permission model uses default connection"
else
    log_fail "Permission model uses '$PERM_CONN' connection (expected: default/null)"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test Suite 2: Roles & Permissions"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test 4: Roles exist
log_test "Checking if roles exist in database..."
ROLE_COUNT=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\Role::count();\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$ROLE_COUNT" -ge 5 ]; then
    log_pass "Found $ROLE_COUNT roles in database"
else
    log_fail "Only found $ROLE_COUNT roles (expected at least 5)"
fi

# Test 5: Super Admin role exists
log_test "Checking if Super Admin role exists..."
HAS_SUPER_ADMIN=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"
\\\$role = \\App\\Models\\Role::where('name', 'Super Admin')->first();
echo \\\$role ? 'yes' : 'no';
\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$HAS_SUPER_ADMIN" = "yes" ]; then
    log_pass "Super Admin role exists"
else
    log_fail "Super Admin role not found"
fi

# Test 6: Permissions exist
log_test "Checking if permissions exist in database..."
PERM_COUNT=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\Permission::count();\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$PERM_COUNT" -ge 10 ]; then
    log_pass "Found $PERM_COUNT permissions in database"
else
    log_fail "Only found $PERM_COUNT permissions (expected at least 10)"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test Suite 3: Users & Authentication"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test 7: Users exist
log_test "Checking if users exist in database..."
USER_COUNT=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\User::count();\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$USER_COUNT" -ge 1 ]; then
    log_pass "Found $USER_COUNT user(s) in database"
else
    log_fail "No users found in database"
fi

# Test 8: Super Admin user exists
log_test "Checking if Super Admin user exists..."
HAS_ADMIN_USER=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"
\\\$user = \\App\\Models\\User::whereHas('roles', function(\\\$q) {
    \\\$q->where('name', 'Super Admin');
})->first();
echo \\\$user ? 'yes' : 'no';
\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$HAS_ADMIN_USER" = "yes" ]; then
    log_pass "User with Super Admin role exists"
    
    # Get admin user details
    ADMIN_INFO=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"
\\\$user = \\App\\Models\\User::whereHas('roles', function(\\\$q) {
    \\\$q->where('name', 'Super Admin');
})->first();
echo 'Email: ' . (\\\$user->email ?? 'N/A') . ', Phone: ' . (\\\$user->phone ?? 'N/A');
\"" 2>/dev/null | tail -n 1)
    log_info "$ADMIN_INFO"
else
    log_fail "No user with Super Admin role found"
fi

# Test 9: User can access admin panel
log_test "Checking if Super Admin user can access admin panel..."
CAN_ACCESS=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"
\\\$user = \\App\\Models\\User::whereHas('roles', function(\\\$q) {
    \\\$q->where('name', 'Super Admin');
})->first();
if (\\\$user) {
    \\\$panel = \\Filament\\Facades\\Filament::getPanel('admin');
    echo \\\$user->canAccessPanel(\\\$panel) ? 'yes' : 'no';
} else {
    echo 'no_user';
}
\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$CAN_ACCESS" = "yes" ]; then
    log_pass "Super Admin user can access admin panel"
elif [ "$CAN_ACCESS" = "no_user" ]; then
    log_fail "No Super Admin user found to test"
else
    log_fail "Super Admin user cannot access admin panel"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test Suite 4: Multitenancy"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test 10: Tenants exist
log_test "Checking if tenants exist in database..."
TENANT_COUNT=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\Tenant::count();\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
if [ "$TENANT_COUNT" -ge 1 ]; then
    log_pass "Found $TENANT_COUNT tenant(s) in database"
else
    log_fail "No tenants found in database"
fi

# Test 11: Tenant has domain
log_test "Checking if tenants have domains..."
if [ "$TENANT_COUNT" -ge 1 ]; then
    DOMAIN_COUNT=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\Stancl\\Tenancy\\Database\\Models\\Domain::count();\"" 2>/dev/null | tail -n 1 | tr -d '\r\n')
    if [ "$DOMAIN_COUNT" -ge 1 ]; then
        log_pass "Found $DOMAIN_COUNT domain(s) configured"
    else
        log_fail "No domains configured for tenants"
    fi
else
    log_info "Skipping domain check (no tenants)"
fi

# Test 12: Check tenant database data
log_test "Checking tenant database data..."
if [ "$TENANT_COUNT" -ge 1 ]; then
    TENANT_DATA=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"
\\\$tenant = \\App\\Models\\Tenant::first();
if (\\\$tenant) {
    \\\$tenant->run(function() {
        \\\$campuses = \\App\\Models\\Campus::count();
        \\\$hostels = \\App\\Models\\Hostel::count();
        \\\$students = \\App\\Models\\Student::count();
        echo 'Campuses: ' . \\\$campuses . ', Hostels: ' . \\\$hostels . ', Students: ' . \\\$students;
    });
} else {
    echo 'No tenant found';
}
\"" 2>/dev/null | tail -n 1)
    log_info "$TENANT_DATA"
    
    if [[ "$TENANT_DATA" == *"Campuses: 0"* ]]; then
        log_fail "Tenant database appears empty (no campuses)"
    else
        log_pass "Tenant database has data"
    fi
else
    log_info "Skipping tenant data check (no tenants)"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test Suite 5: Web Accessibility"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Test 13: Admin login page accessible
log_test "Checking admin login page accessibility..."
ADMIN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://admin.mapservices.in/admin/login)
if [ "$ADMIN_STATUS" = "200" ]; then
    log_pass "Admin login page is accessible (HTTP 200)"
else
    log_fail "Admin login page returned HTTP $ADMIN_STATUS"
fi

# Test 14: API health check
log_test "Checking API health endpoint..."
API_STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://api.mapservices.in/healthz)
if [ "$API_STATUS" = "200" ]; then
    log_pass "API health endpoint is accessible (HTTP 200)"
else
    log_fail "API health endpoint returned HTTP $API_STATUS"
fi

echo ""
echo "╔════════════════════════════════════════════════════════════════════════╗"
echo "║                      VERIFICATION RESULTS                              ║"
echo "╚════════════════════════════════════════════════════════════════════════╝"
echo ""

TOTAL=$((PASS + FAIL))
PERCENTAGE=$((PASS * 100 / TOTAL))

echo -e "${GREEN}Passed:${NC} $PASS/$TOTAL tests (${PERCENTAGE}%)"
echo -e "${RED}Failed:${NC} $FAIL/$TOTAL tests"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}✅ All verification tests passed!${NC}"
    echo ""
    echo "Your MAP HMS system is ready for use:"
    echo "  • Admin Panel: https://admin.mapservices.in/admin/login"
    echo "  • API: https://api.mapservices.in"
    echo ""
    exit 0
elif [ $FAIL -le 3 ]; then
    echo -e "${YELLOW}⚠️  Most tests passed, but some issues remain.${NC}"
    echo ""
    echo "Recommended actions:"
    echo "  1. Review failed tests above"
    echo "  2. Check logs: sudo docker exec ${CONTAINER} tail -100 /var/www/html/storage/logs/laravel.log"
    echo "  3. Re-run seeders if data is missing"
    echo ""
    exit 1
else
    echo -e "${RED}❌ Multiple tests failed. Please review the issues above.${NC}"
    echo ""
    echo "Recommended actions:"
    echo "  1. Check if deployment script ran successfully"
    echo "  2. Review application logs"
    echo "  3. Verify database connectivity"
    echo ""
    exit 2
fi

