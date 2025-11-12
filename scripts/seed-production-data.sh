#!/bin/bash

# Seed Production Data Script
# Purpose: Seed production database with comprehensive Indian test data
# Usage: ./scripts/seed-production-data.sh

set -e

# Colors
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

echo -e "${GREEN}🌱 MAP-HMS Production Data Seeder${NC}"
echo -e "${BLUE}   Host: ${EC2_HOST}${NC}"
echo -e "${BLUE}   SSH Key: ${SSH_KEY}${NC}"
echo ""

# Check SSH key exists
if [ ! -f "${SSH_KEY}" ]; then
    echo -e "${RED}❌ SSH key not found: ${SSH_KEY}${NC}"
    echo -e "${YELLOW}   Please set SSH_KEY environment variable or place key at ${SSH_KEY}${NC}"
    exit 1
fi

# Confirm action
echo -e "${YELLOW}⚠️  This will seed the production database with test data.${NC}"
echo -e "${YELLOW}   This includes:${NC}"
echo -e "${YELLOW}   - 4 Tenants (IITD, NITK, JNU, DU)${NC}"
echo -e "${YELLOW}   - 200-300 students per tenant${NC}"
echo -e "${YELLOW}   - Complete operational data (rooms, outpasses, attendance, etc.)${NC}"
echo ""
read -p "Continue? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Aborted.${NC}"
    exit 0
fi

echo ""
echo -e "${GREEN}Step 1: Testing SSH connection...${NC}"
ssh -i "${SSH_KEY}" -o StrictHostKeyChecking=no "${EC2_USER}@${EC2_HOST}" "echo '✅ SSH connection successful'" || {
    echo -e "${RED}❌ SSH connection failed${NC}"
    exit 1
}

echo ""
echo -e "${GREEN}Step 2: Running ProductionIndiaSeeder...${NC}"
ssh -i "${SSH_KEY}" -o StrictHostKeyChecking=no "${EC2_USER}@${EC2_HOST}" << 'EOF'
    cd /var/www/map-hms
    echo "🌱 Seeding production database..."
    sudo docker exec map-hms-app php artisan db:seed --class=ProductionIndiaSeeder
    echo ""
    echo "✅ Seeding complete!"
EOF

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Seeding failed${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Production data seeded successfully!${NC}"
echo ""
echo -e "${BLUE}📋 Campus Manager Credentials:${NC}"
echo -e "${BLUE}   IITD: +919800000010 / Staff@123${NC}"
echo -e "${BLUE}   NITK: +919810000010 / Staff@123${NC}"
echo -e "${BLUE}   JNU: +919820000010 / Staff@123${NC}"
echo -e "${BLUE}   DU: +919830000010 / Staff@123${NC}"
echo ""
echo -e "${BLUE}🚀 Next Steps:${NC}"
echo "1. Login to Campus Manager:"
echo "   https://admin.mapservices.in/campus-manager"
echo ""
echo "2. Run automated smoke tests:"
echo "   cd api && CM_PHONE=+919800000010 CM_PASSWORD=Staff@123 npx playwright test tests/e2e/campus-manager-smoke.spec.ts"
echo ""
echo "3. Complete manual validation checklist:"
echo "   docs/qa/CAMPUS_MANAGER_MANUAL_CHECKLIST.md"
echo ""
echo -e "${GREEN}🎉 Ready for Campus Manager validation!${NC}"

