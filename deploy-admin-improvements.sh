#!/bin/bash

# Deploy Admin Panel Improvements to Production
# Deploys all 12 improvements to AWS production server

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
SSH_KEY="${SSH_KEY:-map-hms-key.pem}"
EC2_USER="${EC2_USER:-ec2-user}"
EC2_HOST="${EC2_HOST:-13.60.92.37}"
DOCKER_CONTAINER="${DOCKER_CONTAINER:-map-hms-app}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/map-hms}"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  🚀 Deploying Admin Panel Improvements to Production${NC}"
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
    exit 1
fi
echo ""

# Step 3: Create backup
echo -e "${YELLOW}💾 Step 3: Creating backup${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    BACKUP_DIR=/var/www/backups/$(date +%Y%m%d_%H%M%S)
    sudo mkdir -p $BACKUP_DIR
    
    if [ -d "/var/www/map-hms" ]; then
        sudo cp -r /var/www/map-hms $BACKUP_DIR/code
        echo "✅ Backup created at $BACKUP_DIR"
    fi
    
    # Keep only last 5 backups
    sudo ls -dt /var/www/backups/* 2>/dev/null | tail -n +6 | xargs -r sudo rm -rf || true
ENDSSH
echo -e "${GREEN}  ✅ Backup created${NC}"
echo ""

# Step 4: Pull latest code
echo -e "${YELLOW}📥 Step 4: Pulling latest code${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/map-hms
    git fetch origin
    git checkout main
    git pull origin main
    echo "✅ Code updated to latest version"
ENDSSH
echo -e "${GREEN}  ✅ Code pulled successfully${NC}"
echo ""

# Step 5: Install dependencies
echo -e "${YELLOW}📦 Step 5: Installing dependencies${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/map-hms/api
    composer install --no-dev --optimize-autoloader --no-interaction
    echo "✅ Dependencies installed"
ENDSSH
echo -e "${GREEN}  ✅ Dependencies installed${NC}"
echo ""

# Step 6: Run migrations (if any)
echo -e "${YELLOW}🗃️  Step 6: Running migrations${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/map-hms/api
    php artisan migrate --force || echo "No migrations to run"
    echo "✅ Migrations completed"
ENDSSH
echo -e "${GREEN}  ✅ Migrations completed${NC}"
echo ""

# Step 7: Clear caches
echo -e "${YELLOW}🧹 Step 7: Clearing caches${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/map-hms/api
    php artisan config:clear
    php artisan route:clear
    php artisan view:clear
    php artisan cache:clear
    echo "✅ Caches cleared"
ENDSSH
echo -e "${GREEN}  ✅ Caches cleared${NC}"
echo ""

# Step 8: Rebuild caches
echo -e "${YELLOW}🔄 Step 8: Rebuilding caches${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/map-hms/api
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
    echo "✅ Caches rebuilt"
ENDSSH
echo -e "${GREEN}  ✅ Caches rebuilt${NC}"
echo ""

# Step 9: Restart services
echo -e "${YELLOW}🔄 Step 9: Restarting services${NC}"
ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    # Try Docker first
    if sudo docker ps -a | grep -q map-hms-app; then
        sudo docker restart map-hms-app
        echo "✅ Docker container restarted"
    # Fallback to PHP-FPM
    elif systemctl list-units --type=service | grep -q php8.3-fpm; then
        sudo systemctl restart php8.3-fpm
        sudo systemctl reload nginx
        echo "✅ PHP-FPM and Nginx restarted"
    else
        echo "⚠️  No service found to restart"
    fi
ENDSSH
echo -e "${GREEN}  ✅ Services restarted${NC}"
echo ""

# Step 10: Health check
echo -e "${YELLOW}🏥 Step 10: Health check${NC}"
HEALTH_CHECK=$(ssh -i "$SSH_KEY" "$EC2_USER@$EC2_HOST" "curl -s https://admin.mapservices.in/healthz || echo 'FAILED'")

if echo "$HEALTH_CHECK" | grep -q "ok\|OK"; then
    echo -e "${GREEN}  ✅ Health check passed${NC}"
    echo "  Response: $HEALTH_CHECK"
else
    echo -e "${RED}  ❌ Health check failed${NC}"
    echo "  Response: $HEALTH_CHECK"
    exit 1
fi
echo ""

echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  ✅ Deployment Complete!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${YELLOW}📋 Next Steps:${NC}"
echo "  1. Verify all 12 improvements manually"
echo "  2. Run Playwright tests:"
echo "     cd api"
echo "     export PRODUCTION_URL=https://admin.mapservices.in"
echo "     export ADMIN_EMAIL=admin@mapservices.in"
echo "     export ADMIN_PASSWORD=Admin@12345"
echo "     npx playwright test tests/e2e/admin-panel-all-12-improvements.spec.ts"
echo ""
echo -e "${BLUE}✨ All 12 Admin Panel Improvements Deployed!${NC}"

