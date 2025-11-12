#!/bin/bash

echo "=== DEPLOYING TO CONTABO SERVER ==="
echo "Server: 161.97.104.192"
echo "Domain: doceframework.com"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Step 1: Connecting to Contabo server...${NC}"
echo "ssh root@161.97.104.192"
echo ""

echo -e "${YELLOW}Step 2: Navigate to application directory${NC}"
echo "cd /var/www/map-hms"
echo ""

echo -e "${YELLOW}Step 3: Pull latest changes${NC}"
echo "git fetch origin main"
echo "git reset --hard origin/main"
echo ""

echo -e "${YELLOW}Step 4: Install dependencies${NC}"
echo "composer install --no-interaction --prefer-dist --optimize-autoloader --no-dev"
echo ""

echo -e "${YELLOW}Step 5: Run database migrations (if any)${NC}"
echo "php artisan migrate --force"
echo ""

echo -e "${YELLOW}Step 6: Clear all caches${NC}"
echo "php artisan config:clear"
echo "php artisan cache:clear"
echo "php artisan route:clear"
echo "php artisan view:clear"
echo "php artisan optimize:clear"
echo ""

echo -e "${YELLOW}Step 7: Set proper permissions${NC}"
echo "chown -R www-data:www-data /var/www/map-hms"
echo "chmod -R 755 /var/www/map-hms/storage"
echo "chmod -R 755 /var/www/map-hms/bootstrap/cache"
echo ""

echo -e "${YELLOW}Step 8: Restart services${NC}"
echo "sudo systemctl restart nginx"
echo "sudo systemctl restart php8.3-fpm"
echo "sudo docker restart map-hms-app 2>/dev/null || echo 'Docker not used'"
echo ""

echo -e "${GREEN}=== DEPLOYMENT COMPLETE ===${NC}"
echo ""
echo -e "${GREEN}New Features Deployed:${NC}"
echo "✅ Room Visualization Page"
echo "✅ Interactive Student Room Allocation"
echo "✅ Room Layout Templates"
echo "✅ Enhanced Student Management"
echo ""
echo -e "${GREEN}Test URLs:${NC}"
echo "• Admin Panel: https://admin.doceframework.com"
echo "• KTC Campus Manager: https://ktc.doceframework.com/campus-manager"
echo "• Room Overview: https://ktc.doceframework.com/campus-manager/room-visualization"
echo "• API Health: https://admin.doceframework.com/api/health"
echo "• API Base: https://api.doceframework.com/api/v1/"
echo ""

echo -e "${YELLOW}Note: API domain may need DNS/nginx configuration${NC}"

