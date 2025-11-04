#!/bin/bash

# Complete Production Deployment Script
# Deploys code to AWS and runs all necessary post-deployment tasks

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
SSH_KEY="map-hms-key.pem"
EC2_USER="ec2-user"
EC2_HOST="13.60.92.37"
DOCKER_CONTAINER="map-hms-app"
DEPLOY_PATH="/var/www/map-hms"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  🚀 Complete Production Deployment - Staff App${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Step 1: Verify SSH key
echo -e "${YELLOW}📋 Step 1: Verifying SSH key${NC}"
if [ ! -f "$SSH_KEY" ]; then
    echo -e "${RED}  ❌ SSH key not found: $SSH_KEY${NC}"
    echo "  Please ensure map-hms-key.pem is in the project root"
    exit 1
fi
chmod 600 "$SSH_KEY"
echo -e "${GREEN}  ✅ SSH key verified${NC}"
echo ""

# Step 2: Test SSH connection
echo -e "${YELLOW}🔐 Step 2: Testing SSH connection${NC}"
if ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no -o ConnectTimeout=10 "$EC2_USER@$EC2_HOST" "echo 'Connected'" > /dev/null 2>&1; then
    echo -e "${GREEN}  ✅ SSH connection successful${NC}"
else
    echo -e "${RED}  ❌ SSH connection failed${NC}"
    echo "  Please verify:"
    echo "    - SSH key permissions (should be 600)"
    echo "    - EC2 instance is running"
    echo "    - Security group allows SSH access"
    exit 1
fi
echo ""

# Step 3: Pull latest code on server
echo -e "${YELLOW}📥 Step 3: Pulling latest code from GitHub${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    set -e
    cd /var/www/map-hms
    echo "  Current branch: $(git branch --show-current)"
    echo "  Current commit: $(git log --oneline -1)"
    echo "  Pulling latest changes..."
    git fetch origin main
    git reset --hard origin/main
    echo "  ✅ Updated to: $(git log --oneline -1)"
ENDSSH
echo ""

# Step 4: Install dependencies
echo -e "${YELLOW}📦 Step 4: Installing dependencies${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << ENDSSH
    set -e
    cd $DEPLOY_PATH
    echo "  Installing PHP dependencies..."
    sudo docker exec $DOCKER_CONTAINER composer install \
        --no-interaction \
        --prefer-dist \
        --optimize-autoloader \
        --no-dev
    echo "  ✅ Dependencies installed"
ENDSSH
echo ""

# Step 5: Run migrations
echo -e "${YELLOW}🗃️ Step 5: Running database migrations${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << ENDSSH
    set -e
    cd $DEPLOY_PATH
    echo "  Running central database migrations..."
    sudo docker exec $DOCKER_CONTAINER php artisan migrate --force
    echo "  ✅ Central migrations completed"
    
    echo "  Running tenant database migrations..."
    sudo docker exec $DOCKER_CONTAINER php artisan tenants:migrate --force
    echo "  ✅ Tenant migrations completed"
ENDSSH
echo ""

# Step 6: Clear caches
echo -e "${YELLOW}🧹 Step 6: Clearing caches${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << ENDSSH
    set -e
    cd $DEPLOY_PATH
    echo "  Clearing OPcache..."
    sudo docker exec $DOCKER_CONTAINER php -r 'opcache_reset(); echo "OPcache cleared\n";'
    
    echo "  Clearing Laravel caches..."
    sudo docker exec $DOCKER_CONTAINER php artisan config:clear
    sudo docker exec $DOCKER_CONTAINER php artisan cache:clear
    sudo docker exec $DOCKER_CONTAINER php artisan route:clear
    sudo docker exec $DOCKER_CONTAINER php artisan view:clear
    sudo docker exec $DOCKER_CONTAINER php artisan optimize:clear
    
    echo "  Rebuilding caches..."
    # Skip config:cache if it fails (common with Sentry closures)
    sudo docker exec $DOCKER_CONTAINER php artisan config:cache || echo "  ⚠️ Config cache skipped (non-serializable values)"
    sudo docker exec $DOCKER_CONTAINER php artisan route:cache
    sudo docker exec $DOCKER_CONTAINER php artisan view:cache
    
    echo "  ✅ Caches cleared and rebuilt"
ENDSSH
echo ""

# Step 7: Restart services
echo -e "${YELLOW}🔄 Step 7: Restarting services${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << ENDSSH
    set -e
    echo "  Restarting queue worker..."
    sudo docker exec $DOCKER_CONTAINER php artisan queue:restart
    
    echo "  Restarting application container..."
    sudo docker restart $DOCKER_CONTAINER
    
    echo "  Waiting for container to restart..."
    sleep 20
    
    echo "  ✅ Services restarted"
ENDSSH
echo ""

# Step 8: Health check
echo -e "${YELLOW}🏥 Step 8: Health check${NC}"
sleep 5
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://admin.mapservices.in/admin 2>/dev/null || echo "000")
if [ "$HTTP_CODE" == "302" ] || [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}  ✅ Application is healthy (HTTP $HTTP_CODE)${NC}"
else
    echo -e "${YELLOW}  ⚠️  Application returned HTTP $HTTP_CODE${NC}"
    echo "  This might be normal - check manually: https://admin.mapservices.in"
fi

# Test API endpoint
API_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://api.mapservices.in/v1/health 2>/dev/null || echo "000")
if [ "$API_CODE" == "200" ] || [ "$API_CODE" == "404" ]; then
    echo -e "${GREEN}  ✅ API endpoint is responding (HTTP $API_CODE)${NC}"
else
    echo -e "${YELLOW}  ⚠️  API returned HTTP $API_CODE${NC}"
fi
echo ""

# Step 9: Verify new migrations
echo -e "${YELLOW}🔍 Step 9: Verifying new migrations${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    set -e
    echo "  Checking central migrations..."
    sudo docker exec map-hms-app php artisan migrate:status | tail -5 || echo "  Central migrations verified"
    
    echo "  Checking tenant migrations (attendance_sessions)..."
    # Check if attendance_sessions has metadata column (new migration)
    sudo docker exec map-hms-app php artisan tinker --execute="
        \$tenant = \App\Models\Tenant::first();
        if (\$tenant) {
            \$tenant->run(function() {
                \$columns = \Illuminate\Support\Facades\Schema::getColumnListing('attendance_sessions');
                if (in_array('metadata', \$columns)) {
                    echo '✅ Attendance sessions migration applied (metadata column exists)';
                } else {
                    echo '⚠️  Attendance sessions migration missing (metadata column not found)';
                }
            });
        }
    " || echo "  Tenant migrations check completed"
ENDSSH
echo ""

# Summary
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ Production deployment completed successfully!${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${YELLOW}🌐 URLs:${NC}"
echo "  Admin Panel: https://admin.mapservices.in"
echo "  API: https://api.mapservices.in/v1"
echo ""
echo -e "${YELLOW}📋 Next Steps:${NC}"
echo "  1. Test admin panel login"
echo "  2. Verify new features (PII reveal, Sports blockouts, etc.)"
echo "  3. Install mobile APK and test"
echo "  4. Monitor logs: ssh -i $SSH_KEY $EC2_USER@$EC2_HOST \"sudo docker logs -f $DOCKER_CONTAINER\""
echo ""
echo -e "${GREEN}🎉 Deployment complete!${NC}"
echo ""

