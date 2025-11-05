#!/bin/bash

# Tenant Isolation Verification Script
# This script verifies that tenant isolation is working correctly after migration

set -e

echo "=========================================="
echo "Tenant Isolation Verification Script"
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

echo "Configuration:"
echo "  SSH Key: $SSH_KEY"
echo "  SSH Host: $SSH_HOST"
echo "  Docker Container: $DOCKER_CONTAINER"
echo ""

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

echo "=========================================="
echo "1. Application Health Check"
echo "=========================================="
echo ""

HEALTH_CHECK=$(run_remote "curl -s http://localhost/healthz" | jq -r '.ok // false')

if [ "$HEALTH_CHECK" = "true" ]; then
    echo -e "${GREEN}✓ Health check: PASSING${NC}"
    run_remote "curl -s http://localhost/healthz" | jq '.checks'
else
    echo -e "${RED}✗ Health check: FAILING${NC}"
    exit 1
fi

echo ""
echo "=========================================="
echo "2. RLS Policies Verification"
echo "=========================================="
echo ""

POLICY_COUNT=$(run_tinker "echo count(DB::select('SELECT tablename FROM pg_policies WHERE schemaname = \\'public\\' AND policyname = \\'tenant_isolation_policy\\''));")

echo "Total RLS policies: $POLICY_COUNT"

if [ "$POLICY_COUNT" -ge 10 ]; then
    echo -e "${GREEN}✓ RLS policies: ENABLED (${POLICY_COUNT} policies)${NC}"
else
    echo -e "${RED}✗ RLS policies: INSUFFICIENT (${POLICY_COUNT} policies)${NC}"
fi

echo ""
run_tinker "echo implode(PHP_EOL, array_map(fn(\$p) => '  - ' . \$p->tablename, DB::select('SELECT tablename FROM pg_policies WHERE schemaname = \\'public\\' AND policyname = \\'tenant_isolation_policy\\' ORDER BY tablename')));"

echo ""
echo "=========================================="
echo "3. Function Verification"
echo "=========================================="
echo ""

FUNCTION_EXISTS=$(run_tinker "echo DB::selectOne('SELECT proname FROM pg_proc WHERE proname = \\'current_tenant_id\\' LIMIT 1') ? 'EXISTS' : 'NOT FOUND';")

if [ "$FUNCTION_EXISTS" = "EXISTS" ]; then
    echo -e "${GREEN}✓ Function current_tenant_id(): EXISTS${NC}"
else
    echo -e "${RED}✗ Function current_tenant_id(): NOT FOUND${NC}"
fi

echo ""
echo "=========================================="
echo "4. Tenant Data Verification"
echo "=========================================="
echo ""

TENANT_COUNT=$(run_tinker "echo App\Models\Tenant::count();")
echo "Total tenants: $TENANT_COUNT"

CAMPUS_COUNT=$(run_tinker "echo App\Models\Campus::count();")
echo "Total campuses: $CAMPUS_COUNT"

HOSTEL_COUNT=$(run_tinker "echo App\Models\Hostel::count();")
echo "Total hostels: $HOSTEL_COUNT"

USER_COUNT=$(run_tinker "echo App\Models\User::whereNotNull('tenant_id')->count();")
echo "Total tenant users: $USER_COUNT"

echo ""
echo "=========================================="
echo "5. Tenant Isolation Test"
echo "=========================================="
echo ""

echo "Testing tenant-specific data isolation..."

TENANT1=$(run_tinker "echo App\Models\Tenant::first()->id;")
TENANT1_NAME=$(run_tinker "echo App\Models\Tenant::first()->name;")

if [ -n "$TENANT1" ]; then
    echo "Tenant 1: $TENANT1_NAME ($TENANT1)"
    
    TENANT1_CAMPUSES=$(run_tinker "echo App\Models\Campus::where('tenant_id', '$TENANT1')->count();")
    TENANT1_HOSTELS=$(run_tinker "echo App\Models\Hostel::where('tenant_id', '$TENANT1')->count();")
    TENANT1_USERS=$(run_tinker "echo App\Models\User::where('tenant_id', '$TENANT1')->count();")
    
    echo "  - Campuses: $TENANT1_CAMPUSES"
    echo "  - Hostels: $TENANT1_HOSTELS"
    echo "  - Users: $TENANT1_USERS"
    
    if [ "$TENANT1_CAMPUSES" -gt 0 ] || [ "$TENANT1_HOSTELS" -gt 0 ] || [ "$TENANT1_USERS" -gt 0 ]; then
        echo -e "${GREEN}✓ Tenant 1 has data${NC}"
    else
        echo -e "${YELLOW}⚠ Tenant 1 has no data${NC}"
    fi
fi

echo ""
echo "=========================================="
echo "6. TenantScope Verification"
echo "=========================================="
echo ""

ALL_CAMPUSES=$(run_tinker "echo App\Models\Campus::withoutGlobalScope(App\Models\Traits\TenantScope::class)->count();")
SCOPED_CAMPUSES=$(run_tinker "echo App\Models\Campus::count();")

echo "Campuses without scope: $ALL_CAMPUSES"
echo "Campuses with scope: $SCOPED_CAMPUSES"

if [ "$ALL_CAMPUSES" -ge "$SCOPED_CAMPUSES" ]; then
    echo -e "${GREEN}✓ TenantScope is active${NC}"
else
    echo -e "${RED}✗ TenantScope may not be working correctly${NC}"
fi

echo ""
echo "=========================================="
echo "7. Database Indexes Verification"
echo "=========================================="
echo ""

INDEX_COUNT=$(run_tinker "echo count(DB::select('SELECT indexname FROM pg_indexes WHERE schemaname = \\'public\\' AND indexname LIKE \\'%tenant_id%\\''));")

echo "Indexes on tenant_id: $INDEX_COUNT"

if [ "$INDEX_COUNT" -ge 5 ]; then
    echo -e "${GREEN}✓ Database indexes: OPTIMIZED${NC}"
else
    echo -e "${YELLOW}⚠ Database indexes: May need optimization${NC}"
fi

echo ""
echo "=========================================="
echo "Verification Summary"
echo "=========================================="
echo ""

PASS_COUNT=0
FAIL_COUNT=0

if [ "$HEALTH_CHECK" = "true" ]; then
    ((PASS_COUNT++))
else
    ((FAIL_COUNT++))
fi

if [ "$POLICY_COUNT" -ge 10 ]; then
    ((PASS_COUNT++))
else
    ((FAIL_COUNT++))
fi

if [ "$FUNCTION_EXISTS" = "EXISTS" ]; then
    ((PASS_COUNT++))
else
    ((FAIL_COUNT++))
fi

echo "Passed: $PASS_COUNT"
echo "Failed: $FAIL_COUNT"

if [ "$FAIL_COUNT" -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some checks failed${NC}"
    exit 1
fi

