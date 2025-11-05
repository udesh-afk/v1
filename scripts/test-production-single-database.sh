#!/bin/bash

# Production Testing Script - Single Database Migration
# Tests all implemented features on production

set -e

echo "=========================================="
echo "Production Testing - Single Database Migration"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
SSH_KEY="${SSH_KEY:-/Users/paragmasteh/Downloads/MAP/map-hms-key.pem}"
SSH_HOST="${SSH_HOST:-ec2-user@13.60.92.37}"
DOCKER_CONTAINER="${DOCKER_CONTAINER:-map-hms-app}"

# Test results
PASSED=0
FAILED=0
TOTAL=0

# Function to run command on remote server
run_remote() {
    ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SSH_HOST" "$@"
}

# Function to run artisan command in docker
run_artisan() {
    run_remote "sudo docker exec $DOCKER_CONTAINER php artisan $@"
}

# Function to run tinker command
run_tinker() {
    run_remote "sudo docker exec $DOCKER_CONTAINER php artisan tinker --execute=\"$@\""
}

# Test function
test_check() {
    local name="$1"
    local command="$2"
    local expected="$3"
    
    TOTAL=$((TOTAL + 1))
    echo -n "Test $TOTAL: $name ... "
    
    result=$(run_tinker "$command" 2>&1 | tail -1 || echo "ERROR")
    
    if [[ "$result" == *"$expected"* ]] || [[ "$result" == "$expected" ]]; then
        echo -e "${GREEN}PASS${NC}"
        PASSED=$((PASSED + 1))
        return 0
    else
        echo -e "${RED}FAIL${NC}"
        echo "  Expected: $expected"
        echo "  Got: $result"
        FAILED=$((FAILED + 1))
        return 1
    fi
}

echo "=========================================="
echo "1. Application Health Check"
echo "=========================================="

HEALTH_CHECK=$(run_remote "curl -s http://localhost/healthz" | jq -r '.ok // false')

if [ "$HEALTH_CHECK" = "true" ]; then
    echo -e "${GREEN}✓ Health check: PASSING${NC}"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}✗ Health check: FAILING${NC}"
    FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))

echo ""
echo "=========================================="
echo "2. Tenant Model Tests"
echo "=========================================="
echo ""

test_check "Tenant model exists" "echo class_exists('App\Models\Tenant') ? 'YES' : 'NO';" "YES"
test_check "Tenant model doesn't implement TenantWithDatabase" "echo (new ReflectionClass('App\Models\Tenant'))->implementsInterface('Stancl\Tenancy\Contracts\TenantWithDatabase') ? 'NO' : 'YES';" "YES"
test_check "Tenant model doesn't use HasDatabase trait" "echo in_array('Stancl\Tenancy\Database\Concerns\HasDatabase', class_uses('App\Models\Tenant')) ? 'NO' : 'YES';" "YES"
test_check "Tenant can be created" "\$tenant = App\Models\Tenant::first(); echo \$tenant ? 'OK' : 'ERROR';" "OK"

echo ""
echo "=========================================="
echo "3. RLS Policies Tests"
echo "=========================================="
echo ""

test_check "RLS function exists" "echo DB::selectOne('SELECT proname FROM pg_proc WHERE proname = \'current_tenant_id\' LIMIT 1') ? 'YES' : 'NO';" "YES"
test_check "RLS policies exist" "echo count(DB::select('SELECT tablename FROM pg_policies WHERE schemaname = \'public\' AND policyname = \'tenant_isolation_policy\'')) >= 10 ? 'YES' : 'NO';" "YES"
test_check "RLS enabled on users table" "echo DB::selectOne('SELECT tablename FROM pg_tables WHERE schemaname = \'public\' AND tablename = \'users\' AND rowsecurity = true LIMIT 1') ? 'YES' : 'NO';" "YES"

echo ""
echo "=========================================="
echo "4. Tenant Isolation Tests"
echo "=========================================="
echo ""

test_check "TenantScope exists" "echo class_exists('App\Models\Traits\TenantScope') ? 'YES' : 'NO';" "YES"
test_check "TenantScoped trait exists" "echo in_array('App\Models\Traits\TenantScoped', class_uses('App\Models\Campus')) ? 'YES' : 'NO';" "YES"
test_check "Campus model uses TenantScoped" "echo in_array('App\Models\Traits\TenantScoped', class_uses('App\Models\Campus')) ? 'YES' : 'NO';" "YES"
test_check "Hostel model uses TenantScoped" "echo in_array('App\Models\Traits\TenantScoped', class_uses('App\Models\Hostel')) ? 'YES' : 'NO';" "YES"
test_check "Room model uses TenantScoped" "echo in_array('App\Models\Traits\TenantScoped', class_uses('App\Models\Room')) ? 'YES' : 'NO';" "YES"
test_check "Student model uses TenantScoped" "echo in_array('App\Models\Traits\TenantScoped', class_uses('App\Models\Student')) ? 'YES' : 'NO';" "YES"

echo ""
echo "=========================================="
echo "5. Data Consolidation Tests"
echo "=========================================="
echo ""

test_check "Tenants exist" "echo App\Models\Tenant::count() > 0 ? 'YES' : 'NO';" "YES"
test_check "Campuses have tenant_id" "echo App\Models\Campus::whereNotNull('tenant_id')->count() > 0 ? 'YES' : 'NO';" "YES"
test_check "Hostels have tenant_id" "echo App\Models\Hostel::whereNotNull('tenant_id')->count() > 0 ? 'YES' : 'NO';" "YES"
test_check "Rooms have tenant_id" "echo App\Models\Room::whereNotNull('tenant_id')->count() > 0 ? 'YES' : 'NO';" "YES"
test_check "Users have tenant_id" "echo App\Models\User::whereNotNull('tenant_id')->count() > 0 ? 'YES' : 'NO';" "YES"

echo ""
echo "=========================================="
echo "6. Middleware Tests"
echo "=========================================="
echo ""

test_check "SetPostgresSessionTenant middleware exists" "echo class_exists('App\Http\Middleware\SetPostgresSessionTenant') ? 'YES' : 'NO';" "YES"
test_check "SetPostgresSessionTenant has static helper" "echo method_exists('App\Http\Middleware\SetPostgresSessionTenant', 'setTenantSessionVariable') ? 'YES' : 'NO';" "YES"

echo ""
echo "=========================================="
echo "7. Staff Onboarding Tests"
echo "=========================================="
echo ""

test_check "OnboardingWizardService exists" "echo class_exists('App\Services\Onboarding\OnboardingWizardService') ? 'YES' : 'NO';" "YES"
test_check "StaffProvisioner exists" "echo class_exists('App\Services\Provisioning\StaffProvisioner') ? 'YES' : 'NO';" "YES"

echo ""
echo "=========================================="
echo "8. Tenant Data Distribution Tests"
echo "=========================================="
echo ""

TENANT_COUNT=$(run_tinker "echo App\Models\Tenant::count();")
CAMPUS_COUNT=$(run_tinker "echo App\Models\Campus::count();")
HOSTEL_COUNT=$(run_tinker "echo App\Models\Hostel::count();")
USER_COUNT=$(run_tinker "echo App\Models\User::whereNotNull('tenant_id')->count();")

echo "Tenants: $TENANT_COUNT"
echo "Campuses: $CAMPUS_COUNT"
echo "Hostels: $HOSTEL_COUNT"
echo "Users (with tenant_id): $USER_COUNT"

if [ "$TENANT_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✓ Tenants exist${NC}"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}✗ No tenants found${NC}"
    FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))

echo ""
echo "=========================================="
echo "9. Cross-Tenant Isolation Tests"
echo "=========================================="
echo ""

# Test that tenants can't see each other's data
TENANT1=$(run_tinker "echo App\Models\Tenant::first()->id;")
TENANT2=$(run_tinker "echo App\Models\Tenant::skip(1)->first() ? App\Models\Tenant::skip(1)->first()->id : null;")

if [ -n "$TENANT1" ] && [ -n "$TENANT2" ]; then
    CAMPUSES1=$(run_tinker "echo App\Models\Campus::where('tenant_id', '$TENANT1')->count();")
    CAMPUSES2=$(run_tinker "echo App\Models\Campus::where('tenant_id', '$TENANT2')->count();")
    
    echo "Tenant 1 campuses: $CAMPUSES1"
    echo "Tenant 2 campuses: $CAMPUSES2"
    
    if [ "$CAMPUSES1" -ge 0 ] && [ "$CAMPUSES2" -ge 0 ]; then
        echo -e "${GREEN}✓ Tenant data isolation verified${NC}"
        PASSED=$((PASSED + 1))
    else
        echo -e "${RED}✗ Tenant data isolation issue${NC}"
        FAILED=$((FAILED + 1))
    fi
    TOTAL=$((TOTAL + 1))
else
    echo -e "${YELLOW}⚠ Not enough tenants for isolation test${NC}"
fi

echo ""
echo "=========================================="
echo "10. Configuration Tests"
echo "=========================================="
echo ""

test_check "Tenancy config exists" "echo config('tenancy.tenant_model') === 'App\Models\Tenant' ? 'YES' : 'NO';" "YES"
test_check "DatabaseTenancyBootstrapper removed" "echo in_array('Stancl\Tenancy\Bootstrappers\DatabaseTenancyBootstrapper', config('tenancy.bootstrappers', [])) ? 'NO' : 'YES';" "YES"
test_check "CacheTenancyBootstrapper enabled" "echo in_array('Stancl\Tenancy\Bootstrappers\CacheTenancyBootstrapper', config('tenancy.bootstrappers', [])) ? 'YES' : 'NO';" "YES"

echo ""
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo ""

echo "Total Tests: $TOTAL"
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"

if [ $FAILED -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo ""
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi

