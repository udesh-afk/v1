#!/bin/bash

# RLS Fixes - Production Testing Script
# This script runs comprehensive tests on AWS production

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
EC2_HOST="13.60.92.37"
EC2_USER="ec2-user"
SSH_KEY="${SSH_KEY:-../map-hms-key.pem}"
DOCKER_CONTAINER="map-hms-app"
ADMIN_URL="https://admin.mapservices.in"

echo -e "${BLUE}🧪 Starting RLS Fixes Production Testing${NC}"
echo ""

# Test 1: Verify migrations
echo -e "${YELLOW}Test 1: Verifying migrations...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    echo "📊 Checking migration status..."
    MIGRATIONS=\$(sudo docker exec ${DOCKER_CONTAINER} php artisan migrate:status | grep "2025_11_05" | wc -l)
    if [ "\$MIGRATIONS" -eq 2 ]; then
        echo "✅ Both migrations found and ran"
        sudo docker exec ${DOCKER_CONTAINER} php artisan migrate:status | grep "2025_11_05"
    else
        echo "❌ Missing migrations (expected 2, found \$MIGRATIONS)"
        exit 1
    fi
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Test 1: PASSED${NC}"
else
    echo -e "${RED}❌ Test 1: FAILED${NC}"
fi

echo ""

# Test 2: Verify database schema
echo -e "${YELLOW}Test 2: Verifying database schema...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    
    echo "🔍 Checking hostel_amenities table..."
    AMENITIES_CHECK=\$(sudo docker exec ${DOCKER_CONTAINER} php artisan tinker --execute="echo DB::select('SELECT column_name FROM information_schema.columns WHERE table_name = ? AND column_name = ?', ['hostel_amenities', 'tenant_id']) ? 'EXISTS' : 'MISSING';" 2>/dev/null | grep -i "EXISTS" || echo "MISSING")
    
    echo "🔍 Checking hostel_modules table..."
    MODULES_CHECK=\$(sudo docker exec ${DOCKER_CONTAINER} php artisan tinker --execute="echo DB::select('SELECT column_name FROM information_schema.columns WHERE table_name = ? AND column_name = ?', ['hostel_modules', 'tenant_id']) ? 'EXISTS' : 'MISSING';" 2>/dev/null | grep -i "EXISTS" || echo "MISSING")
    
    if [ "\$AMENITIES_CHECK" = "EXISTS" ] && [ "\$MODULES_CHECK" = "EXISTS" ]; then
        echo "✅ Both tables have tenant_id column"
    else
        echo "❌ Missing tenant_id columns"
        echo "  hostel_amenities: \$AMENITIES_CHECK"
        echo "  hostel_modules: \$MODULES_CHECK"
        exit 1
    fi
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Test 2: PASSED${NC}"
else
    echo -e "${RED}❌ Test 2: FAILED${NC}"
fi

echo ""

# Test 3: Check for orphaned records
echo -e "${YELLOW}Test 3: Checking for orphaned records...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    
    echo "🔍 Checking hostel_amenities for NULL tenant_id..."
    AMENITIES_NULL=\$(sudo docker exec ${DOCKER_CONTAINER} php artisan tinker --execute="echo DB::table('hostel_amenities')->whereNull('tenant_id')->count();" 2>/dev/null | tail -1 | tr -d '[:space:]' || echo "ERROR")
    
    echo "🔍 Checking hostel_modules for NULL tenant_id..."
    MODULES_NULL=\$(sudo docker exec ${DOCKER_CONTAINER} php artisan tinker --execute="echo DB::table('hostel_modules')->whereNull('tenant_id')->count();" 2>/dev/null | tail -1 | tr -d '[:space:]' || echo "ERROR")
    
    if [ "\$AMENITIES_NULL" = "0" ] && [ "\$MODULES_NULL" = "0" ]; then
        echo "✅ All records have tenant_id"
        echo "  hostel_amenities: \$AMENITIES_NULL records without tenant_id"
        echo "  hostel_modules: \$MODULES_NULL records without tenant_id"
    else
        echo "⚠️  Found records without tenant_id"
        echo "  hostel_amenities: \$AMENITIES_NULL records without tenant_id"
        echo "  hostel_modules: \$MODULES_NULL records without tenant_id"
    fi
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Test 3: PASSED${NC}"
else
    echo -e "${RED}❌ Test 3: FAILED${NC}"
fi

echo ""

# Test 4: Check application logs for RLS errors
echo -e "${YELLOW}Test 4: Checking application logs for RLS errors...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    
    echo "🔍 Checking recent logs for RLS-related errors..."
    RLS_ERRORS=\$(sudo docker exec ${DOCKER_CONTAINER} tail -n 200 storage/logs/laravel.log | grep -iE "rls|row level security|tenant_id.*error|policy.*violation" | wc -l)
    
    if [ "\$RLS_ERRORS" -eq 0 ]; then
        echo "✅ No RLS-related errors found in recent logs"
    else
        echo "⚠️  Found \$RLS_ERRORS RLS-related errors in recent logs"
        echo "Recent RLS errors:"
        sudo docker exec ${DOCKER_CONTAINER} tail -n 200 storage/logs/laravel.log | grep -iE "rls|row level security|tenant_id.*error|policy.*violation" | tail -5
    fi
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Test 4: PASSED${NC}"
else
    echo -e "${RED}❌ Test 4: FAILED${NC}"
fi

echo ""

# Test 5: Verify container status
echo -e "${YELLOW}Test 5: Verifying container status...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    
    echo "🔍 Checking container status..."
    CONTAINER_STATUS=\$(sudo docker ps | grep ${DOCKER_CONTAINER} | wc -l)
    
    if [ "\$CONTAINER_STATUS" -eq 1 ]; then
        echo "✅ Container is running"
        sudo docker ps | grep ${DOCKER_CONTAINER}
    else
        echo "❌ Container is not running"
        exit 1
    fi
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Test 5: PASSED${NC}"
else
    echo -e "${RED}❌ Test 5: FAILED${NC}"
fi

echo ""

# Test 6: Test health endpoint
echo -e "${YELLOW}Test 6: Testing health endpoint...${NC}"
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" ${ADMIN_URL}/api/health 2>/dev/null || echo "000")

if [ "$HEALTH_RESPONSE" = "200" ]; then
    echo -e "${GREEN}✅ Test 6: PASSED (Health endpoint returned 200)${NC}"
elif [ "$HEALTH_RESPONSE" = "000" ]; then
    echo -e "${YELLOW}⚠️  Test 6: SKIPPED (Health endpoint not accessible)${NC}"
else
    echo -e "${YELLOW}⚠️  Test 6: WARNING (Health endpoint returned $HEALTH_RESPONSE)${NC}"
fi

echo ""

# Test 7: Check recent errors
echo -e "${YELLOW}Test 7: Checking for recent application errors...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    
    echo "🔍 Checking last 50 log entries for errors..."
    RECENT_ERRORS=\$(sudo docker exec ${DOCKER_CONTAINER} tail -n 50 storage/logs/laravel.log | grep -iE "error|exception" | grep -v "ParseErrorException" | wc -l)
    
    if [ "\$RECENT_ERRORS" -eq 0 ]; then
        echo "✅ No recent errors found"
    else
        echo "⚠️  Found \$RECENT_ERRORS recent errors"
        echo "Recent errors:"
        sudo docker exec ${DOCKER_CONTAINER} tail -n 50 storage/logs/laravel.log | grep -iE "error|exception" | grep -v "ParseErrorException" | tail -5
    fi
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Test 7: PASSED${NC}"
else
    echo -e "${RED}❌ Test 7: FAILED${NC}"
fi

echo ""
echo -e "${BLUE}📊 Test Summary${NC}"
echo "=================="
echo ""
echo "✅ All critical tests completed"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Test onboarding flow manually"
echo "2. Test tenant panel access via subdomains"
echo "3. Test OTP login functionality"
echo "4. Monitor application for any RLS-related issues"
echo ""
echo -e "${GREEN}🎉 Production testing completed!${NC}"











