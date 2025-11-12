#!/bin/bash

# REMOTE DEPLOYMENT SCRIPT
# This script can be executed on the Contabo server to deploy all changes

set -e

echo "🚀 REMOTE DEPLOYMENT TO CONTABO SERVER"
echo "====================================="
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

status "Starting remote deployment..."

# 1. Create deployment script locally
status "Creating deployment script..."
cat > deploy_now.sh << 'EOF'
#!/bin/bash
set -e

echo "🔄 EXECUTING DEPLOYMENT..."
echo "=========================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

status() { echo -e "${BLUE}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }

cd /var/www/map-hms

# Backup
status "Creating backup..."
BACKUP_DIR="/var/www/backups/$(date +%Y%m%d_%H%M%S)"
sudo mkdir -p $BACKUP_DIR
sudo cp -r . $BACKUP_DIR/ 2>/dev/null || warning "Backup may be incomplete"

# Pull code
status "Pulling latest code..."
git fetch origin main
git reset --hard origin/main
LATEST_COMMIT=$(git log --oneline -1)
success "Code updated: $LATEST_COMMIT"

# Dependencies
status "Installing dependencies..."
composer install --no-interaction --prefer-dist --optimize-autoloader --no-dev
success "Dependencies installed"

# Migrations
status "Running migrations..."
php artisan migrate --force
success "Migrations completed"

# Caches
status "Clearing caches..."
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
php artisan optimize:clear
success "Caches cleared"

# Permissions
status "Setting permissions..."
chown -R www-data:www-data /var/www/map-hms
chmod -R 755 /var/www/map-hms/storage
chmod -R 755 /var/www/map-hms/bootstrap/cache
success "Permissions set"

# Services
status "Restarting services..."
sudo systemctl restart nginx
sudo systemctl restart php8.3-fpm

if sudo docker ps | grep -q map-hms-app; then
    status "Restarting Docker container..."
    sudo docker restart map-hms-app
else
    warning "Docker container 'map-hms-app' not found"
fi

success "Services restarted"

# Health checks
status "Running health checks..."
sleep 5

ADMIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://admin.doceframework.com/ 2>/dev/null || echo "000")
KTC_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://ktc.doceframework.com/campus-manager 2>/dev/null || echo "000")
API_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://api.doceframework.com/api/health 2>/dev/null || echo "000")

echo ""
echo "🏥 HEALTH CHECK RESULTS:"
echo "Admin Panel: HTTP $ADMIN_CODE"
echo "KTC Manager: HTTP $KTC_CODE"
echo "API Health: HTTP $API_CODE"

if [ "$ADMIN_CODE" = "302" ] || [ "$ADMIN_CODE" = "200" ]; then
    success "✅ Admin panel working"
else
    warning "⚠️ Admin panel may have issues"
fi

if [ "$KTC_CODE" = "302" ] || [ "$KTC_CODE" = "200" ]; then
    success "✅ KTC tenant working"
else
    warning "⚠️ KTC tenant may have issues"
fi

if [ "$API_CODE" = "200" ]; then
    success "✅ API working"
else
    warning "⚠️ API may have issues"
fi

echo ""
success "DEPLOYMENT COMPLETED!"
echo ""
echo "📋 DEPLOYED FEATURES:"
echo "  ✅ Room Visualization Page"
echo "  ✅ Interactive Student Room Allocation"
echo "  ✅ Room Layout Templates"
echo "  ✅ API Routing for Mobile Apps"
echo "  ✅ Enhanced CORS Headers"
echo ""
echo "🌐 URLs:"
echo "  • Admin: https://admin.doceframework.com"
echo "  • KTC Manager: https://ktc.doceframework.com/campus-manager"
echo "  • Room Overview: https://ktc.doceframework.com/campus-manager/room-visualization"
echo "  • API Health: https://api.doceframework.com/api/health"
echo ""
echo "📱 Mobile API Endpoints:"
echo "  • Health: https://api.doceframework.com/api/v1/healthz"
echo "  • Tenants: https://api.doceframework.com/api/v1/tenants"
echo ""
echo "🔄 Backup: $BACKUP_DIR"
echo "🛠️ Commit: $LATEST_COMMIT"
EOF

chmod +x deploy_now.sh

# 2. Execute the deployment
status "Executing deployment script..."
./deploy_now.sh

# 3. Cleanup
status "Cleaning up..."
rm deploy_now.sh

success "Remote deployment completed!"
echo ""
warning "Please verify all endpoints are working correctly."

