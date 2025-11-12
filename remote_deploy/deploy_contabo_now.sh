#!/bin/bash

# DEPLOYMENT SCRIPT FOR CONTABO SERVER
# Run this on your Contabo server: 161.97.104.192

set -e

echo "🚀 DEPLOYING MAP-HMS TO CONTABO SERVER"
echo "======================================"
echo "Server: 161.97.104.192"
echo "Domain: doceframework.com"
echo "Timestamp: $(date)"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Function to print status
status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -d "/var/www/map-hms" ]; then
    error "Directory /var/www/map-hms not found!"
    exit 1
fi

cd /var/www/map-hms

status "Starting deployment process..."

# 1. Backup current state
status "Creating backup..."
BACKUP_DIR="/var/www/backups/$(date +%Y%m%d_%H%M%S)"
sudo mkdir -p $BACKUP_DIR
sudo cp -r . $BACKUP_DIR/ 2>/dev/null || warning "Backup may be incomplete"

# 2. Pull latest changes
status "Pulling latest code from GitHub..."
git fetch origin main
git reset --hard origin/main
LATEST_COMMIT=$(git log --oneline -1)
success "Code updated: $LATEST_COMMIT"

# 3. Install dependencies
status "Installing PHP dependencies..."
composer install --no-interaction --prefer-dist --optimize-autoloader --no-dev
success "Dependencies installed"

# 4. Run migrations
status "Running database migrations..."
php artisan migrate --force
success "Migrations completed"

# 5. Clear caches
status "Clearing application caches..."
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
php artisan optimize:clear
success "Caches cleared"

# 6. Set permissions
status "Setting file permissions..."
chown -R www-data:www-data /var/www/map-hms
chmod -R 755 /var/www/map-hms/storage
chmod -R 755 /var/www/map-hms/bootstrap/cache
success "Permissions set"

# 7. Restart services
status "Restarting web services..."
sudo systemctl restart nginx
sudo systemctl restart php8.3-fpm

# Check if Docker container exists and restart it
if sudo docker ps | grep -q map-hms-app; then
    status "Restarting Docker container..."
    sudo docker restart map-hms-app
else
    warning "Docker container 'map-hms-app' not found - assuming direct PHP-FPM setup"
fi

success "Services restarted"

# 8. Health check
status "Running health checks..."
sleep 5

# Test admin panel
ADMIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://admin.doceframework.com/ 2>/dev/null || echo "000")
if [ "$ADMIN_CODE" = "302" ] || [ "$ADMIN_CODE" = "200" ]; then
    success "Admin panel: HTTP $ADMIN_CODE ✅"
else
    warning "Admin panel: HTTP $ADMIN_CODE ⚠️"
fi

# Test API health
API_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://api.doceframework.com/api/health 2>/dev/null || echo "000")
if [ "$API_CODE" = "200" ]; then
    success "API health: HTTP $API_CODE ✅"
else
    warning "API health: HTTP $API_CODE ⚠️"
fi

# Test KTC tenant
KTC_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://ktc.doceframework.com/campus-manager 2>/dev/null || echo "000")
if [ "$KTC_CODE" = "302" ] || [ "$KTC_CODE" = "200" ]; then
    success "KTC Campus Manager: HTTP $KTC_CODE ✅"
else
    warning "KTC Campus Manager: HTTP $KTC_CODE ⚠️"
fi

echo ""
echo "======================================"
success "DEPLOYMENT COMPLETED!"
echo ""
echo "📋 DEPLOYED FEATURES:"
echo "  ✅ Room Visualization Page"
echo "  ✅ Interactive Student Room Allocation"
echo "  ✅ Room Layout Templates"
echo "  ✅ API Routing for Mobile Apps"
echo "  ✅ Enhanced CORS Headers"
echo ""
echo "🌐 ACCESS URLs:"
echo "  • Admin Panel: https://admin.doceframework.com"
echo "  • API Base: https://api.doceframework.com/api/v1/"
echo "  • API Health: https://api.doceframework.com/api/health"
echo "  • KTC Campus Manager: https://ktc.doceframework.com/campus-manager"
echo "  • Room Overview: https://ktc.doceframework.com/campus-manager/room-visualization"
echo ""
echo "📱 MOBILE APP API ENDPOINTS:"
echo "  • Health Check: https://api.doceframework.com/api/v1/healthz"
echo "  • Tenants List: https://api.doceframework.com/api/v1/tenants"
echo "  • Login: https://{tenant}.doceframework.com/api/v1/auth/login"
echo ""
echo "🔄 BACKUP LOCATION: $BACKUP_DIR"
echo "🛠️  LATEST COMMIT: $LATEST_COMMIT"
echo ""
warning "Please test the application thoroughly before considering deployment complete."

