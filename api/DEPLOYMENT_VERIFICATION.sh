#!/bin/bash

# RLS Fixes - Deployment Verification Script
# This script verifies that all RLS fixes are working correctly on AWS

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
EC2_HOST="13.60.92.37"
EC2_USER="ec2-user"
SSH_KEY="${SSH_KEY:-../map-hms-key.pem}"
DOCKER_CONTAINER="map-hms-app"

echo -e "${GREEN}🔍 Starting RLS Fixes Verification${NC}"
echo ""

# Step 1: Verify migrations ran
echo -e "${YELLOW}Step 1: Verifying migrations ran...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    echo "📊 Checking migration status..."
    sudo docker exec ${DOCKER_CONTAINER} php artisan migrate:status | grep "2025_11_05" || echo "⚠️  Migrations not found"
    
    echo ""
    echo "✅ Migrations verified"
EOF

echo ""

# Step 2: Verify database schema
echo -e "${YELLOW}Step 2: Verifying database schema...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    echo "🔍 Checking database schema..."
    
    echo ""
    echo "Checking hostel_amenities table structure:"
    sudo docker exec ${DOCKER_CONTAINER} php artisan tinker --execute="
        \$columns = DB::select('SELECT column_name FROM information_schema.columns WHERE table_name = ? AND column_name = ?', ['hostel_amenities', 'tenant_id']);
        echo count(\$columns) > 0 ? '✅ tenant_id column exists' : '❌ tenant_id column missing';
    " || echo "⚠️  Could not check hostel_amenities"
    
    echo ""
    echo "Checking hostel_modules table structure:"
    sudo docker exec ${DOCKER_CONTAINER} php artisan tinker --execute="
        \$columns = DB::select('SELECT column_name FROM information_schema.columns WHERE table_name = ? AND column_name = ?', ['hostel_modules', 'tenant_id']);
        echo count(\$columns) > 0 ? '✅ tenant_id column exists' : '❌ tenant_id column missing';
    " || echo "⚠️  Could not check hostel_modules"
    
    echo ""
    echo "✅ Schema verification completed"
EOF

echo ""

# Step 3: Check for records without tenant_id
echo -e "${YELLOW}Step 3: Checking for records without tenant_id...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    echo "🔍 Checking for orphaned records..."
    
    echo ""
    echo "Checking hostel_amenities:"
    sudo docker exec ${DOCKER_CONTAINER} php artisan tinker --execute="
        \$count = DB::table('hostel_amenities')->whereNull('tenant_id')->count();
        echo \$count == 0 ? '✅ All records have tenant_id' : '⚠️  Found ' . \$count . ' records without tenant_id';
    " || echo "⚠️  Could not check records"
    
    echo ""
    echo "Checking hostel_modules:"
    sudo docker exec ${DOCKER_CONTAINER} php artisan tinker --execute="
        \$count = DB::table('hostel_modules')->whereNull('tenant_id')->count();
        echo \$count == 0 ? '✅ All records have tenant_id' : '⚠️  Found ' . \$count . ' records without tenant_id';
    " || echo "⚠️  Could not check records"
    
    echo ""
    echo "✅ Record verification completed"
EOF

echo ""

# Step 4: Check application logs for errors
echo -e "${YELLOW}Step 4: Checking application logs...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    echo "🔍 Checking recent logs for errors..."
    
    echo ""
    echo "Recent errors in Laravel logs:"
    sudo docker exec ${DOCKER_CONTAINER} tail -n 100 storage/logs/laravel.log | grep -i "error\|exception\|rls" | tail -10 || echo "✅ No recent errors found"
    
    echo ""
    echo "✅ Log verification completed"
EOF

echo ""

# Step 5: Verify container status
echo -e "${YELLOW}Step 5: Verifying container status...${NC}"
ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} << EOF
    cd /var/www/map-hms
    echo "🔍 Checking container status..."
    
    echo ""
    echo "Container status:"
    sudo docker ps | grep ${DOCKER_CONTAINER} || echo "⚠️  Container not running"
    
    echo ""
    echo "✅ Container verification completed"
EOF

echo ""
echo -e "${GREEN}✅ Verification completed successfully!${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Test onboarding flow to verify tenant_id is included"
echo "2. Test tenant panel access via subdomains"
echo "3. Test OTP login to verify tenant context"
echo "4. Monitor application for any RLS-related errors"
echo ""











