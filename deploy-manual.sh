#!/bin/bash

# Manual Deployment Script
# Use this instead of GitHub Actions if needed

set -e

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║          🚀 Manual Deployment to AWS                         ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Configuration
EC2_HOST="13.60.92.37"
EC2_USER="ec2-user"
SSH_KEY="map-hms-key.pem"
DEPLOY_PATH="/var/www/map-hms"
DOCKER_CONTAINER="map-hms-app"

echo "📊 Checking local repository..."
git status --short

echo ""
echo "📤 Pushing to GitHub..."
git push origin main || echo "⚠️ Push failed or nothing to push"

echo ""
echo "🔐 Connecting to AWS..."
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'DEPLOY'
set -e

echo "📦 Creating backup..."
BACKUP_DIR=/var/www/backups/manual-$(date +%Y%m%d_%H%M%S)
sudo mkdir -p $BACKUP_DIR
sudo cp -r /var/www/map-hms $BACKUP_DIR/code
echo "✅ Backup: $BACKUP_DIR"

echo ""
echo "🔄 Pulling latest code..."
cd /var/www/map-hms
git fetch origin main
git reset --hard origin/main
echo "✅ Updated to: $(git log --oneline -1)"

echo ""
echo "📦 Installing dependencies..."
sudo docker exec map-hms-app composer install --no-interaction --prefer-dist --optimize-autoloader --no-dev

echo ""
echo "🗃️ Running migrations..."
sudo docker exec map-hms-app php artisan migrate --force

echo ""
echo "🧹 Clearing caches..."
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan view:clear

echo ""
echo "🔄 Restarting services..."
sudo docker exec map-hms-app php artisan queue:restart
sudo docker restart map-hms-app

echo ""
echo "⏳ Waiting for services to start..."
sleep 15

echo ""
echo "✅ Deployment complete!"
DEPLOY

echo ""
echo "🏥 Health check..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://$EC2_HOST/admin)
echo "Admin Panel: HTTP $HTTP_CODE"

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║          ✅ DEPLOYMENT SUCCESSFUL!                           ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
echo "🌐 Admin: http://13.60.92.37/admin"
echo "🌐 Admin: https://admin.mapservices.in"
echo ""

