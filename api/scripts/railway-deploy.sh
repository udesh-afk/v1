#!/bin/bash
# Railway Pre-Deploy Script
# This runs automatically before deployment

set -e

echo "🚀 Starting Railway deployment..."

# Wait for database to be ready
echo "⏳ Waiting for database..."
timeout 30 bash -c 'until pg_isready -h $PGHOST -p $PGPORT -U $PGUSER; do sleep 1; done' || echo "⚠️  Database check timeout (proceeding anyway)"

# Clear caches
echo "🧹 Clearing caches..."
php artisan config:clear
php artisan cache:clear
php artisan view:clear
php artisan route:clear

# Run migrations
echo "📊 Running migrations..."
php artisan migrate --force --no-interaction

# Seed essential data (if needed)
if [ "$APP_ENV" = "demo" ] || [ "$RAILWAY_INITIAL_DEPLOY" = "true" ]; then
    echo "🌱 Seeding database..."
    php artisan db:seed --class=ProductionSeeder --force --no-interaction || echo "⚠️  Seeding skipped"
fi

# Cache configuration for production
echo "⚡ Caching configuration..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Create storage symlink
echo "🔗 Creating storage link..."
php artisan storage:link || echo "⚠️  Storage link already exists"

# Set permissions
echo "🔒 Setting permissions..."
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache || echo "⚠️  Permission change skipped (not root)"

echo "✅ Deployment preparation complete!"

