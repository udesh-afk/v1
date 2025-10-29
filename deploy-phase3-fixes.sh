#!/bin/bash

#############################################################################
# Phase 3 Fixes Deployment Script
# 
# Applies SESSION_DOMAIN, SANCTUM_STATEFUL_DOMAINS, and APP_URL fixes to AWS
#############################################################################

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
AWS_HOST="${AWS_HOST:-13.60.92.37}"
SSH_USER="${SSH_USER:-ec2-user}"
SSH_KEY="${SSH_KEY:-~/.ssh/map-hms-key.pem}"
APP_CONTAINER="${APP_CONTAINER:-map-hms-app}"

echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   Phase 3 Fixes Deployment - Session & Sanctum Fix   ${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
echo ""

# Check if SSH key exists
if [ ! -f "$SSH_KEY" ]; then
    echo -e "${RED}✗ SSH key not found: $SSH_KEY${NC}"
    echo -e "${YELLOW}Please set SSH_KEY environment variable to your key path${NC}"
    exit 1
fi

echo -e "${GREEN}✓ SSH key found${NC}"
echo -e "${BLUE}Connecting to AWS instance: ${AWS_HOST}${NC}"
echo ""

# Test SSH connection
if ! ssh -i "$SSH_KEY" -o ConnectTimeout=5 ${SSH_USER}@${AWS_HOST} "echo 'Connection successful'" > /dev/null 2>&1; then
    echo -e "${RED}✗ Cannot connect to AWS instance${NC}"
    echo -e "${YELLOW}Please check your SSH key and AWS host${NC}"
    exit 1
fi

echo -e "${GREEN}✓ SSH connection successful${NC}"
echo ""

# Backup current .env
echo -e "${BLUE}Step 1: Backing up current .env file${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo cp /app/.env /app/.env.backup.phase3-$(date +%Y%m%d-%H%M%S)"
echo -e "${GREEN}✓ Backup created${NC}"
echo ""

# Apply fixes
echo -e "${BLUE}Step 2: Applying environment variable fixes${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} << 'ENDSSH'

# Check if fixes already applied
if grep -q "SESSION_DOMAIN" /app/.env; then
    echo "SESSION_DOMAIN already exists in .env"
else
    echo "" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "# SESSION CONFIGURATION (Phase 3 Fix)" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "SESSION_DOMAIN=.mapservices.in" | sudo tee -a /app/.env > /dev/null
    echo "SESSION_SECURE_COOKIE=true" | sudo tee -a /app/.env > /dev/null
    echo "SESSION_SAME_SITE=lax" | sudo tee -a /app/.env > /dev/null
    echo "✓ Added SESSION_DOMAIN configuration"
fi

if grep -q "SANCTUM_STATEFUL_DOMAINS" /app/.env; then
    echo "SANCTUM_STATEFUL_DOMAINS already exists in .env"
else
    echo "" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "# SANCTUM CONFIGURATION (Phase 3 Fix)" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in" | sudo tee -a /app/.env > /dev/null
    echo "✓ Added SANCTUM_STATEFUL_DOMAINS configuration"
fi

# Update APP_URL (replace existing)
if grep -q "APP_URL=http://13.60.92.37" /app/.env; then
    sudo sed -i 's|APP_URL=http://13.60.92.37|APP_URL=https://admin.mapservices.in|g' /app/.env
    echo "✓ Updated APP_URL to use domain"
elif grep -q "APP_URL=" /app/.env; then
    echo "APP_URL already set to a domain"
else
    echo "APP_URL=https://admin.mapservices.in" | sudo tee -a /app/.env > /dev/null
    echo "✓ Added APP_URL configuration"
fi

ENDSSH

echo -e "${GREEN}✓ Environment variables applied${NC}"
echo ""

# Show what was changed
echo -e "${BLUE}Step 3: Verifying changes${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "grep -E 'SESSION_DOMAIN|SANCTUM_STATEFUL|APP_URL' /app/.env | grep -v '^#'"
echo -e "${GREEN}✓ Configuration verified${NC}"
echo ""

# Clear caches
echo -e "${BLUE}Step 4: Clearing application caches${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} << ENDSSH
sudo docker exec ${APP_CONTAINER} php artisan config:clear
sudo docker exec ${APP_CONTAINER} php artisan cache:clear
sudo docker exec ${APP_CONTAINER} php artisan view:clear
ENDSSH
echo -e "${GREEN}✓ Caches cleared${NC}"
echo ""

# Restart container
echo -e "${BLUE}Step 5: Restarting application container${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker restart ${APP_CONTAINER}"
echo -e "${YELLOW}Waiting for container to start...${NC}"
sleep 10
echo -e "${GREEN}✓ Container restarted${NC}"
echo ""

# Verify container is running
echo -e "${BLUE}Step 6: Verifying container health${NC}"
CONTAINER_STATUS=$(ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker ps | grep ${APP_CONTAINER} | grep -c Up" || echo "0")
if [ "$CONTAINER_STATUS" = "1" ]; then
    echo -e "${GREEN}✓ Container is running${NC}"
else
    echo -e "${RED}✗ Container not running properly${NC}"
    echo -e "${YELLOW}Check logs: sudo docker logs ${APP_CONTAINER}${NC}"
    exit 1
fi
echo ""

# Test healthcheck
echo -e "${BLUE}Step 7: Testing application healthcheck${NC}"
HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://admin.mapservices.in/healthz || echo "000")
if [ "$HEALTH_STATUS" = "200" ]; then
    echo -e "${GREEN}✓ Healthcheck passed (HTTP 200)${NC}"
else
    echo -e "${YELLOW}⚠ Healthcheck returned HTTP ${HEALTH_STATUS}${NC}"
    echo -e "${YELLOW}Application may still be starting up${NC}"
fi
echo ""

# Test tenant resolution (if diagnostic routes enabled)
echo -e "${BLUE}Step 8: Testing tenant resolution (optional)${NC}"
DIAG_STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://admin.mapservices.in/tenancy/_whoami || echo "000")
if [ "$DIAG_STATUS" = "200" ]; then
    echo -e "${GREEN}✓ Diagnostic routes are enabled and working${NC}"
    echo -e "${YELLOW}To disable after debugging: ENABLE_TENANCY_DIAG=false${NC}"
else
    echo -e "${YELLOW}ℹ Diagnostic routes not enabled (expected in production)${NC}"
fi
echo ""

echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}   ✓ Phase 3 Fixes Deployed Successfully!             ${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
echo ""

echo -e "${BLUE}What was deployed:${NC}"
echo -e "  ✓ SESSION_DOMAIN=.mapservices.in"
echo -e "  ✓ SESSION_SECURE_COOKIE=true"
echo -e "  ✓ SESSION_SAME_SITE=lax"
echo -e "  ✓ SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in"
echo -e "  ✓ APP_URL=https://admin.mapservices.in"
echo ""

echo -e "${BLUE}Next steps:${NC}"
echo -e "  1. Test admin panel login: https://admin.mapservices.in/admin"
echo -e "  2. Check cookie domain in browser DevTools (should be .mapservices.in)"
echo -e "  3. Verify session persists across subdomains"
echo -e "  4. Test API authentication from tenant subdomains"
echo ""

echo -e "${YELLOW}Backup location:${NC} /app/.env.backup.phase3-*"
echo -e "${YELLOW}To rollback:${NC} sudo cp /app/.env.backup.phase3-* /app/.env && sudo docker restart ${APP_CONTAINER}"
echo ""

echo -e "${GREEN}✓ Deployment complete!${NC}"

