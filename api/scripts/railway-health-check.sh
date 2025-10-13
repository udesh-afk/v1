#!/bin/bash
# Railway Health Check Script
# Verifies deployment is healthy

set -e

BASE_URL="${RAILWAY_PUBLIC_DOMAIN:-localhost:8080}"

echo "🏥 Running health checks on $BASE_URL..."

# Check 1: HTTP Response
echo "1. Checking HTTP response..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "https://$BASE_URL/api/health" || echo "000")

if [ "$HTTP_CODE" = "200" ]; then
    echo "   ✅ HTTP health check passed (200 OK)"
else
    echo "   ❌ HTTP health check failed (HTTP $HTTP_CODE)"
    exit 1
fi

# Check 2: Database Connection
echo "2. Checking database connection..."
php artisan tinker --execute="DB::connection()->getPdo(); echo 'Connected';" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ Database connection successful"
else
    echo "   ❌ Database connection failed"
    exit 1
fi

# Check 3: Redis Connection
echo "3. Checking Redis connection..."
php artisan tinker --execute="Redis::ping(); echo 'Connected';" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ Redis connection successful"
else
    echo "   ❌ Redis connection failed"
    exit 1
fi

# Check 4: Storage (S3) Connection
echo "4. Checking S3 storage..."
php artisan tinker --execute="Storage::disk('s3')->exists('health-check.txt') || Storage::disk('s3')->put('health-check.txt', 'OK'); echo 'Connected';" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "   ✅ S3 storage accessible"
else
    echo "   ⚠️  S3 storage check failed (may need configuration)"
fi

# Check 5: Queue Workers
echo "5. Checking Horizon status..."
HORIZON_STATUS=$(php artisan horizon:status 2>&1 || echo "inactive")
if [[ "$HORIZON_STATUS" == *"running"* ]]; then
    echo "   ✅ Horizon is running"
else
    echo "   ⚠️  Horizon may not be running ($HORIZON_STATUS)"
fi

echo ""
echo "✅ Health checks complete!"
echo "🌐 Access your application at: https://$BASE_URL"
echo "🎛️  Filament Admin: https://$BASE_URL/admin"
echo "📊 Horizon Dashboard: https://$BASE_URL/horizon"

