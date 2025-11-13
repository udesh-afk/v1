#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../../"

echo "Starting Postgres (docker compose) ..."
docker compose up -d postgres

echo "Waiting for Postgres to be healthy ..."
for i in {1..40}; do
  if docker inspect --format='{{json .State.Health.Status}}' map-hms-pg | grep -q healthy; then
    break
  fi
  sleep 2
done

export DB_CONNECTION=pgsql
export DB_HOST=127.0.0.1
export DB_PORT=5432
export DB_DATABASE=map_hms_test
export DB_USERNAME=map
export DB_PASSWORD=map

echo "Running migrate:fresh ..."
php artisan migrate:fresh --force

echo "Running tests ..."
php artisan test --filter=AdminPanelAccessTest
php artisan test --filter=TenantPanelAccessTest
php artisan test --filter=TicketPolicyTenantDbTest

echo "Listing Filament routes ..."
php artisan route:list | grep filament || true

echo "Done."
























