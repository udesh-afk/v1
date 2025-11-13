#!/bin/bash
cd /var/www/map-hms
echo "=== Starting Cache Fix ==="
cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
echo "Backup created"
if grep -q "^CACHE_STORE" .env 2>/dev/null; then
  sed -i 's/^CACHE_STORE=.*/CACHE_STORE=database/' .env
  echo "Updated CACHE_STORE to database"
else
  echo "" >> .env
  echo "CACHE_STORE=database" >> .env
  echo "Added CACHE_STORE=database"
fi
echo "Current CACHE_STORE setting:"
grep "^CACHE_STORE" .env || echo "CACHE_STORE not found"
echo ""
echo "Creating cache table..."
sudo docker exec map-hms-app php artisan cache:table 2>/dev/null || echo "Cache table check done"
echo "Running migrations..."
sudo docker exec map-hms-app php artisan migrate --force
echo "Clearing caches..."
sudo docker exec map-hms-app php artisan cache:clear
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan route:clear
sudo docker exec map-hms-app php artisan view:clear
echo "Restarting container..."
sudo docker restart map-hms-app
echo ""
echo "=== Cache Fix Completed Successfully! ==="

