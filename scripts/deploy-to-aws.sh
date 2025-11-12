#!/bin/bash

# MAP-HMS Deployment Script for AWS
# This script deploys code changes to AWS and ensures proper cache clearing

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SSH_KEY="map-hms-key.pem"
EC2_USER="ec2-user"
EC2_HOST="13.60.92.37"
DOCKER_CONTAINER="map-hms-app"
APP_PATH="/var/www/map-hms"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  MAP-HMS Deployment Script${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Step 1: Pre-deployment checks
echo -e "${YELLOW}📋 Step 1: Pre-deployment checks${NC}"
echo "  Checking SSH key..."
if [ ! -f "../$SSH_KEY" ]; then
    echo -e "${RED}  ❌ SSH key not found: $SSH_KEY${NC}"
    exit 1
fi
echo -e "${GREEN}  ✅ SSH key found${NC}"

echo "  Checking git status..."
cd ../api
GIT_STATUS=$(git status --porcelain)
if [ -n "$GIT_STATUS" ]; then
    echo -e "${YELLOW}  ⚠️  Uncommitted changes detected:${NC}"
    echo "$GIT_STATUS" | head -5
    echo ""
    read -p "  Continue anyway? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${RED}  ❌ Deployment cancelled${NC}"
        exit 1
    fi
fi
cd ..
echo -e "${GREEN}  ✅ Pre-checks completed${NC}"
echo ""

# Step 2: Pull latest code on server
echo -e "${YELLOW}📥 Step 2: Pulling latest code from GitHub${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/map-hms
    echo "  Current branch: $(git branch --show-current)"
    echo "  Pulling latest changes..."
    git fetch origin
    git pull origin main
    echo "  ✅ Code updated"
ENDSSH
echo ""

# Step 3: Deploy specific files (if needed for hotfix)
echo -e "${YELLOW}📤 Step 3: Deploy critical files${NC}"
echo "  Deploying User model..."
scp -i "$SSH_KEY" api/app/Models/User.php "$EC2_USER@$EC2_HOST:/tmp/"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" \
    "sudo docker cp /tmp/User.php $DOCKER_CONTAINER:$APP_PATH/app/Models/User.php"

echo "  Deploying Providers..."
scp -i "$SSH_KEY" api/app/Providers/Filament/AdminPanelProvider.php "$EC2_USER@$EC2_HOST:/tmp/"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" \
    "sudo docker cp /tmp/AdminPanelProvider.php $DOCKER_CONTAINER:$APP_PATH/app/Providers/Filament/AdminPanelProvider.php"

echo -e "${GREEN}  ✅ Files deployed${NC}"
echo ""

# Step 4: Clear OPcache (CRITICAL!)
echo -e "${YELLOW}🗑️  Step 4: Clearing OPcache${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" \
    "sudo docker exec $DOCKER_CONTAINER php -r 'opcache_reset(); echo \"OPcache cleared\\n\";'"
echo -e "${GREEN}  ✅ OPcache cleared${NC}"
echo ""

# Step 5: Clear Laravel caches
echo -e "${YELLOW}🗑️  Step 5: Clearing Laravel caches${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << ENDSSH
    echo "  Clearing config cache..."
    sudo docker exec $DOCKER_CONTAINER php artisan config:clear
    
    echo "  Clearing route cache..."
    sudo docker exec $DOCKER_CONTAINER php artisan route:clear
    
    echo "  Clearing view cache..."
    sudo docker exec $DOCKER_CONTAINER php artisan view:clear
    
    echo "  Clearing compiled cache..."
    sudo docker exec $DOCKER_CONTAINER php artisan optimize:clear
ENDSSH
echo -e "${GREEN}  ✅ Laravel caches cleared${NC}"
echo ""

# Step 6: Run migrations (if needed)
echo -e "${YELLOW}📦 Step 6: Running database migrations${NC}"
read -p "  Run migrations? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" \
        "sudo docker exec $DOCKER_CONTAINER php artisan migrate --force"
    echo -e "${GREEN}  ✅ Migrations completed${NC}"
else
    echo -e "${YELLOW}  ⏭️  Migrations skipped${NC}"
fi
echo ""

# Step 7: Restart container
echo -e "${YELLOW}🔄 Step 7: Restarting application${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" \
    "sudo docker restart $DOCKER_CONTAINER"
echo "  Waiting for container to restart..."
sleep 30
echo -e "${GREEN}  ✅ Application restarted${NC}"
echo ""

# Step 8: Health check
echo -e "${YELLOW}🏥 Step 8: Health check${NC}"
HEALTH_CHECK=$(curl -s -o /dev/null -w "%{http_code}" https://admin.mapservices.in/admin)
if [ "$HEALTH_CHECK" == "302" ] || [ "$HEALTH_CHECK" == "200" ]; then
    echo -e "${GREEN}  ✅ Application is responding (HTTP $HEALTH_CHECK)${NC}"
else
    echo -e "${RED}  ❌ Application health check failed (HTTP $HEALTH_CHECK)${NC}"
    echo -e "${YELLOW}  Check logs:${NC}"
    echo "    ssh -i $SSH_KEY $EC2_USER@$EC2_HOST \"sudo docker logs $DOCKER_CONTAINER --tail 50\""
fi
echo ""

# Step 9: Verify fix
echo -e "${YELLOW}🧪 Step 9: Verification${NC}"
echo "  Testing role loading..."
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    sudo docker exec map-hms-app php artisan tinker --execute="
        \$u = \App\Models\User::where('email','admin@mapservices.in')->first();
        echo 'Connection: ' . \$u->getConnectionName() . PHP_EOL;
        echo 'Has Super Admin: ' . (\$u->hasRole('Super Admin') ? 'YES' : 'NO') . PHP_EOL;
    "
ENDSSH
echo -e "${GREEN}  ✅ Verification completed${NC}"
echo ""

# Summary
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. Test admin panel: https://admin.mapservices.in/admin"
echo "  2. Monitor logs: ssh -i $SSH_KEY $EC2_USER@$EC2_HOST \"sudo docker logs -f $DOCKER_CONTAINER\""
echo "  3. Check Sentry for errors: https://sentry.io"
echo ""
echo -e "${GREEN}🎉 Deployment complete!${NC}"


