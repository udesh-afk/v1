#!/bin/bash
# Fix Cache Configuration on AWS Production Server
# This script updates CACHE_STORE to 'database' to support cache tagging

set -e

# AWS Server Configuration
EC2_HOST="13.60.92.37"
EC2_USER="ec2-user"
DEPLOY_PATH="/var/www/map-hms"
DOCKER_CONTAINER="map-hms-app"

# Find SSH key
SSH_KEY=""
if [ -n "$SSH_KEY" ]; then
    SSH_KEY="$SSH_KEY"
elif [ -f "../map-hms-key.pem" ]; then
    SSH_KEY="../map-hms-key.pem"
elif [ -f "map-hms-key.pem" ]; then
    SSH_KEY="map-hms-key.pem"
elif [ -f "$HOME/.ssh/map-hms-key.pem" ]; then
    SSH_KEY="$HOME/.ssh/map-hms-key.pem"
else
    echo "❌ Error: SSH key not found!"
    echo "Please place map-hms-key.pem in one of these locations:"
    echo "  - ../map-hms-key.pem"
    echo "  - map-hms-key.pem"
    echo "  - ~/.ssh/map-hms-key.pem"
    echo "Or set SSH_KEY environment variable"
    exit 1
fi

echo "🔧 Fixing Cache Configuration on AWS Production"
echo "================================================"
echo "Server: $EC2_HOST"
echo "SSH Key: $SSH_KEY"
echo ""

# Test SSH connection
echo "📡 Testing SSH connection..."
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" "echo '✅ SSH connection successful'" || {
    echo "❌ SSH connection failed!"
    exit 1
}

echo ""
echo "🚀 Starting cache configuration fix..."
echo ""

# Execute fix commands on remote server
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    set -e
    
    DEPLOY_PATH="/var/www/map-hms"
    DOCKER_CONTAINER="map-hms-app"
    
    echo "📂 Navigating to project directory..."
    cd "$DEPLOY_PATH" || {
        echo "❌ Error: Project directory not found at $DEPLOY_PATH"
        exit 1
    }
    
    echo "✅ Found project at: $DEPLOY_PATH"
    echo ""
    
    # Backup .env file
    echo "💾 Creating backup of .env file..."
    if [ -f .env ]; then
        cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
        echo "✅ Backup created"
    else
        echo "⚠️  Warning: .env file not found"
    fi
    echo ""
    
    # Update CACHE_STORE in .env
    echo "🔧 Updating CACHE_STORE setting..."
    if grep -q "^CACHE_STORE" .env 2>/dev/null; then
        sed -i 's/^CACHE_STORE=.*/CACHE_STORE=database/' .env
        echo "✅ Updated existing CACHE_STORE"
    else
        echo "" >> .env
        echo "CACHE_STORE=database" >> .env
        echo "✅ Added CACHE_STORE=database"
    fi
    
    echo ""
    echo "📋 Current CACHE_STORE setting:"
    grep "^CACHE_STORE" .env || echo "⚠️  CACHE_STORE not found in .env"
    echo ""
    
    # Create cache table migration
    echo "📊 Creating cache table migration..."
    sudo docker exec "$DOCKER_CONTAINER" php artisan cache:table 2>/dev/null || echo "⚠️  Cache table migration already exists or not needed"
    echo ""
    
    # Run migrations
    echo "🔄 Running database migrations..."
    sudo docker exec "$DOCKER_CONTAINER" php artisan migrate --force
    echo "✅ Migrations completed"
    echo ""
    
    # Clear all caches
    echo "🧹 Clearing all caches..."
    sudo docker exec "$DOCKER_CONTAINER" php artisan cache:clear
    sudo docker exec "$DOCKER_CONTAINER" php artisan config:clear
    sudo docker exec "$DOCKER_CONTAINER" php artisan route:clear
    sudo docker exec "$DOCKER_CONTAINER" php artisan view:clear
    echo "✅ All caches cleared"
    echo ""
    
    # Restart Docker container to ensure new config is loaded
    echo "🔄 Restarting Docker container..."
    sudo docker restart "$DOCKER_CONTAINER" || echo "⚠️  Could not restart container (may need manual restart)"
    echo ""
    
    echo "✅ Cache configuration fixed successfully!"
    echo ""
    echo "📝 Next steps:"
    echo "  1. Test login in the mobile app"
    echo "  2. Verify the 'server configuration error' is resolved"
    echo "  3. Monitor application logs if needed:"
    echo "     sudo docker logs $DOCKER_CONTAINER --tail 50"
ENDSSH

echo ""
echo "✅ Cache configuration fix completed!"
echo ""
echo "🌐 Test the application at: https://admin.mapservices.in"

