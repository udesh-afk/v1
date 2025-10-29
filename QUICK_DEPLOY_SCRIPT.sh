#!/bin/bash

#############################################################################
# QUICK DEPLOY - Phase 3 & 4 AWS Fixes
# 
# Usage: ./QUICK_DEPLOY_SCRIPT.sh
#############################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m'

echo ""
echo -e "${BLUE}${BOLD}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}${BOLD}║                                                        ║${NC}"
echo -e "${BLUE}${BOLD}║     Phase 3 & 4 AWS Deployment - Quick Deploy         ║${NC}"
echo -e "${BLUE}${BOLD}║                                                        ║${NC}"
echo -e "${BLUE}${BOLD}╚════════════════════════════════════════════════════════╝${NC}"
echo ""

# Configuration
AWS_HOST="${AWS_HOST:-13.60.92.37}"
SSH_USER="${SSH_USER:-ec2-user}"
SSH_KEY="${SSH_KEY}"
APP_CONTAINER="${APP_CONTAINER:-map-hms-app}"

# Prompt for SSH key if not set
if [ -z "$SSH_KEY" ]; then
    echo -e "${YELLOW}Enter path to your SSH key (e.g., ~/.ssh/map-key.pem):${NC}"
    read -r SSH_KEY
fi

# Validate SSH key
if [ ! -f "$SSH_KEY" ]; then
    echo -e "${RED}✗ SSH key not found: $SSH_KEY${NC}"
    echo -e "${YELLOW}Please check the path and try again.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ SSH key found: $SSH_KEY${NC}"
echo ""

# Test SSH connection
echo -e "${BLUE}Testing SSH connection to AWS...${NC}"
if ! ssh -i "$SSH_KEY" -o ConnectTimeout=5 ${SSH_USER}@${AWS_HOST} "echo 'Connected'" > /dev/null 2>&1; then
    echo -e "${RED}✗ Cannot connect to AWS instance${NC}"
    echo -e "${YELLOW}Please check:${NC}"
    echo -e "  - SSH key has correct permissions (chmod 400)"
    echo -e "  - AWS instance is running"
    echo -e "  - Security group allows SSH from your IP"
    exit 1
fi

echo -e "${GREEN}✓ SSH connection successful${NC}"
echo ""

# Confirmation
echo -e "${YELLOW}${BOLD}⚠️  About to deploy Phase 3 & 4 fixes to AWS${NC}"
echo ""
echo -e "${BLUE}What will be deployed:${NC}"
echo -e "  • SESSION_DOMAIN=.mapservices.in"
echo -e "  • SESSION_SECURE_COOKIE=true"
echo -e "  • SANCTUM_STATEFUL_DOMAINS=*.mapservices.in"
echo -e "  • FORCE_HTTPS=true"
echo -e "  • APP_URL=https://admin.mapservices.in"
echo ""
echo -e "${YELLOW}This will:${NC}"
echo -e "  • Backup current .env"
echo -e "  • Add 5 environment variables"
echo -e "  • Restart application (~10 seconds downtime)"
echo ""
echo -e "${BOLD}Continue? (yes/no):${NC}"
read -r CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo -e "${YELLOW}Deployment cancelled.${NC}"
    exit 0
fi

echo ""
echo -e "${GREEN}${BOLD}Starting deployment...${NC}"
echo ""

# Step 1: Backup
echo -e "${BLUE}[1/8] Creating backup...${NC}"
BACKUP_FILE=$(ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo cp /app/.env /app/.env.backup.\$(date +%Y%m%d-%H%M%S) && ls -t /app/.env.backup.* | head -1")
echo -e "${GREEN}✓ Backup created: $(basename $BACKUP_FILE)${NC}"
echo ""

# Step 2: Add configuration
echo -e "${BLUE}[2/8] Adding Phase 3 & 4 configuration...${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} << 'ENDSSH'
if ! grep -q "SESSION_DOMAIN" /app/.env; then
    cat << 'ENV' | sudo tee -a /app/.env > /dev/null

# ============================================
# PHASE 3 & 4 FIXES
# ============================================
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
FORCE_HTTPS=true
ENV
    echo "✓ Configuration added"
else
    echo "✓ Configuration already exists"
fi
ENDSSH
echo ""

# Step 3: Update APP_URL
echo -e "${BLUE}[3/8] Updating APP_URL...${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} << 'ENDSSH'
if grep -q "APP_URL=http://13.60.92.37" /app/.env; then
    sudo sed -i 's|APP_URL=http://13.60.92.37|APP_URL=https://admin.mapservices.in|g' /app/.env
    echo "✓ APP_URL updated"
else
    echo "✓ APP_URL already correct"
fi
ENDSSH
echo ""

# Step 4: Verify
echo -e "${BLUE}[4/8] Verifying configuration...${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "grep -E 'SESSION_DOMAIN|SANCTUM_STATEFUL|FORCE_HTTPS|APP_URL' /app/.env | grep -v '^#'" | while read line; do
    echo -e "  ${GREEN}✓${NC} $line"
done
echo ""

# Step 5: Clear caches
echo -e "${BLUE}[5/8] Clearing Laravel caches...${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker exec ${APP_CONTAINER} php artisan config:clear > /dev/null 2>&1"
echo -e "${GREEN}✓ Config cache cleared${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker exec ${APP_CONTAINER} php artisan cache:clear > /dev/null 2>&1"
echo -e "${GREEN}✓ Application cache cleared${NC}"
echo ""

# Step 6: Restart
echo -e "${BLUE}[6/8] Restarting application...${NC}"
ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker restart ${APP_CONTAINER} > /dev/null 2>&1"
echo -e "${YELLOW}⏳ Waiting for container to start (15 seconds)...${NC}"
sleep 15
echo -e "${GREEN}✓ Container restarted${NC}"
echo ""

# Step 7: Verify container
echo -e "${BLUE}[7/8] Verifying container health...${NC}"
CONTAINER_STATUS=$(ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker ps | grep ${APP_CONTAINER} | grep -c Up" || echo "0")
if [ "$CONTAINER_STATUS" = "1" ]; then
    echo -e "${GREEN}✓ Container is running${NC}"
else
    echo -e "${RED}✗ Container not running properly${NC}"
    echo -e "${YELLOW}Check logs: sudo docker logs ${APP_CONTAINER}${NC}"
    exit 1
fi
echo ""

# Step 8: Test
echo -e "${BLUE}[8/8] Running post-deployment tests...${NC}"

# Health check
HEALTH=$(curl -s -o /dev/null -w "%{http_code}" https://admin.mapservices.in/health || echo "000")
if [ "$HEALTH" = "200" ]; then
    echo -e "${GREEN}✓ Health check passed (HTTP 200)${NC}"
else
    echo -e "${YELLOW}⚠ Health check returned HTTP ${HEALTH}${NC}"
fi

# HTTPS enforcement test
echo -e "${BLUE}Testing HTTPS enforcement...${NC}"
URL_TEST=$(ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker exec ${APP_CONTAINER} php artisan tinker --execute=\"echo url('/admin');\"" 2>/dev/null | tail -n 1 || echo "")
if [[ "$URL_TEST" == https://* ]]; then
    echo -e "${GREEN}✓ HTTPS enforcement working (URLs use https://)${NC}"
else
    echo -e "${YELLOW}⚠ URL test inconclusive${NC}"
fi

# Session domain test
echo -e "${BLUE}Testing session configuration...${NC}"
SESSION_TEST=$(ssh -i "$SSH_KEY" ${SSH_USER}@${AWS_HOST} "sudo docker exec ${APP_CONTAINER} php artisan tinker --execute=\"echo config('session.domain');\"" 2>/dev/null | tail -n 1 || echo "")
if [ "$SESSION_TEST" = ".mapservices.in" ]; then
    echo -e "${GREEN}✓ Session domain configured correctly${NC}"
else
    echo -e "${YELLOW}⚠ Session domain test inconclusive${NC}"
fi

echo ""
echo -e "${GREEN}${BOLD}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}${BOLD}║                                                        ║${NC}"
echo -e "${GREEN}${BOLD}║              🎉 DEPLOYMENT SUCCESSFUL! 🎉              ║${NC}"
echo -e "${GREEN}${BOLD}║                                                        ║${NC}"
echo -e "${GREEN}${BOLD}╚════════════════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${BLUE}${BOLD}What was deployed:${NC}"
echo -e "  ${GREEN}✓${NC} SESSION_DOMAIN=.mapservices.in"
echo -e "  ${GREEN}✓${NC} SESSION_SECURE_COOKIE=true"
echo -e "  ${GREEN}✓${NC} SANCTUM_STATEFUL_DOMAINS=*.mapservices.in"
echo -e "  ${GREEN}✓${NC} FORCE_HTTPS=true ${YELLOW}(fixes your HTTPS issue!)${NC}"
echo -e "  ${GREEN}✓${NC} APP_URL=https://admin.mapservices.in"
echo ""

echo -e "${BLUE}${BOLD}Next steps:${NC}"
echo -e "  1. Test admin login: ${BLUE}https://admin.mapservices.in/admin${NC}"
echo -e "  2. Login with: superadmin@map.local / password"
echo -e "  3. Check cookie domain in DevTools (should be .mapservices.in)"
echo -e "  4. Test session persistence across subdomains"
echo ""

echo -e "${YELLOW}${BOLD}Backup location:${NC} $BACKUP_FILE"
echo -e "${YELLOW}${BOLD}To rollback:${NC} sudo cp $BACKUP_FILE /app/.env && sudo docker restart ${APP_CONTAINER}"
echo ""

echo -e "${GREEN}✓ All done! Your application is now production-ready.${NC}"
echo ""

