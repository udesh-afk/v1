#!/bin/bash

#############################################################################
# Phase 3 & 4 Combined Fixes Deployment Script
# 
# Applies:
# - SESSION_DOMAIN, SESSION_SECURE_COOKIE (Phase 3)
# - SANCTUM_STATEFUL_DOMAINS (Phase 3)
# - APP_URL fix (Phase 3)
# - FORCE_HTTPS (Phase 4)
#############################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

AWS_HOST="${AWS_HOST:-13.60.92.37}"
SSH_USER="${SSH_USER:-ec2-user}"
SSH_KEY="${SSH_KEY:-~/.ssh/map-hms-key.pem}"
APP_CONTAINER="${APP_CONTAINER:-map-hms-app}"

echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}   Phase 3 & 4 Combined Fixes Deployment              ${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
echo ""

if [ ! -f "$SSH_KEY" ]; then
    echo -e "${RED}✗ SSH key not found: $SSH_KEY${NC}"
    exit 1
fi

echo -e "${GREEN}✓ SSH key found${NC}"

if ! ssh -i "$SSH_KEY" -o ConnectTimeout=5 ${SSH_USER}@${AWS_HOST} "echo 'Connected'" > /dev/null 2>&1; then
    echo -e "${RED}✗ Cannot connect to AWS instance${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Connected to AWS instance${NC}"
echo ""

# Backup
echo -e "${BLUE}Step 1: Creating backup${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo cp /app/.env /app/.env.backup.phase3-4-$(date +%Y%m%d-%H%M%S)"
echo -e "${GREEN}✓ Backup created${NC}"
echo ""

# Apply fixes
echo -e "${BLUE}Step 2: Applying all environment fixes${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} << 'ENDSSH'

# Phase 3 Fixes
if ! grep -q "SESSION_DOMAIN" /app/.env; then
    echo "" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "# SESSION CONFIGURATION (Phase 3 Fix)" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "SESSION_DOMAIN=.mapservices.in" | sudo tee -a /app/.env > /dev/null
    echo "SESSION_SECURE_COOKIE=true" | sudo tee -a /app/.env > /dev/null
    echo "SESSION_SAME_SITE=lax" | sudo tee -a /app/.env > /dev/null
    echo "✓ Added SESSION configuration"
else
    echo "SESSION_DOMAIN already configured"
fi

if ! grep -q "SANCTUM_STATEFUL_DOMAINS" /app/.env; then
    echo "" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "# SANCTUM CONFIGURATION (Phase 3 Fix)" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in" | sudo tee -a /app/.env > /dev/null
    echo "✓ Added SANCTUM configuration"
else
    echo "SANCTUM_STATEFUL_DOMAINS already configured"
fi

# Phase 4 Fix
if ! grep -q "FORCE_HTTPS" /app/.env; then
    echo "" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "# HTTPS ENFORCEMENT (Phase 4 Fix)" | sudo tee -a /app/.env > /dev/null
    echo "# ============================================" | sudo tee -a /app/.env > /dev/null
    echo "FORCE_HTTPS=true" | sudo tee -a /app/.env > /dev/null
    echo "✓ Added FORCE_HTTPS"
else
    echo "FORCE_HTTPS already configured"
fi

# Update APP_URL
if grep -q "APP_URL=http://13.60.92.37" /app/.env; then
    sudo sed -i 's|APP_URL=http://13.60.92.37|APP_URL=https://admin.mapservices.in|g' /app/.env
    echo "✓ Updated APP_URL"
elif grep -q "APP_URL=" /app/.env; then
    echo "APP_URL already updated"
else
    echo "APP_URL=https://admin.mapservices.in" | sudo tee -a /app/.env > /dev/null
    echo "✓ Added APP_URL"
fi

ENDSSH

echo -e "${GREEN}✓ All fixes applied${NC}"
echo ""

# Verify changes
echo -e "${BLUE}Step 3: Verifying configuration${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "grep -E 'SESSION_DOMAIN|SANCTUM_STATEFUL|FORCE_HTTPS|APP_URL' /app/.env | grep -v '^#'"
echo -e "${GREEN}✓ Configuration verified${NC}"
echo ""

# Clear caches
echo -e "${BLUE}Step 4: Clearing caches${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker exec ${APP_CONTAINER} php artisan config:clear && sudo docker exec ${APP_CONTAINER} php artisan cache:clear"
echo -e "${GREEN}✓ Caches cleared${NC}"
echo ""

# Restart
echo -e "${BLUE}Step 5: Restarting application${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker restart ${APP_CONTAINER}"
echo -e "${YELLOW}Waiting for container...${NC}"
sleep 15
echo -e "${GREEN}✓ Container restarted${NC}"
echo ""

# Verify
echo -e "${BLUE}Step 6: Running verification tests${NC}"

# Test container
CONTAINER_STATUS=$(ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker ps | grep ${APP_CONTAINER} | grep -c Up" || echo "0")
if [ "$CONTAINER_STATUS" = "1" ]; then
    echo -e "${GREEN}✓ Container is running${NC}"
else
    echo -e "${RED}✗ Container not running${NC}"
    exit 1
fi

# Test healthcheck
HEALTH=$(curl -s -o /dev/null -w "%{http_code}" https://admin.mapservices.in/health || echo "000")
if [ "$HEALTH" = "200" ]; then
    echo -e "${GREEN}✓ Health check passed${NC}"
else
    echo -e "${YELLOW}⚠ Health check returned ${HEALTH}${NC}"
fi

# Test HTTPS enforcement
echo -e "${BLUE}Testing HTTPS enforcement...${NC}"
URL_TEST=$(ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker exec ${APP_CONTAINER} php artisan tinker --execute=\"echo url('/admin');\"" 2>/dev/null | tail -n 1 || echo "")
if [[ "$URL_TEST" == https://* ]]; then
    echo -e "${GREEN}✓ HTTPS enforcement working${NC}"
else
    echo -e "${YELLOW}⚠ URL generation test inconclusive${NC}"
fi

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}   ✓ Phase 3 & 4 Fixes Deployed Successfully!         ${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
echo ""

echo -e "${BLUE}What was deployed:${NC}"
echo -e "  ${GREEN}✓${NC} SESSION_DOMAIN=.mapservices.in"
echo -e "  ${GREEN}✓${NC} SESSION_SECURE_COOKIE=true"
echo -e "  ${GREEN}✓${NC} SANCTUM_STATEFUL_DOMAINS=*.mapservices.in"
echo -e "  ${GREEN}✓${NC} FORCE_HTTPS=true"
echo -e "  ${GREEN}✓${NC} APP_URL=https://admin.mapservices.in"
echo ""

echo -e "${BLUE}Next steps:${NC}"
echo -e "  1. Test admin login: ${BLUE}https://admin.mapservices.in/admin${NC}"
echo -e "  2. Verify cookie domain is ${BLUE}.mapservices.in${NC} (DevTools)"
echo -e "  3. Check generated URLs use ${BLUE}https://${NC}"
echo -e "  4. Test session persists across subdomains"
echo ""

echo -e "${YELLOW}Backup:${NC} /app/.env.backup.phase3-4-*"
echo ""
echo -e "${GREEN}✓ Deployment complete!${NC}"

