#!/bin/bash

# Queue Worker Script for MAP-HMS
# Handles report generation and other async tasks

set -e

echo "Starting MAP-HMS Queue Worker..."

# Ensure we're in the right directory
cd "$(dirname "$0")/.."

# Check if queue table exists
if ! php artisan migrate:status | grep -q "jobs"; then
    echo "Creating jobs table..."
    php artisan queue:table
    php artisan migrate --force
fi

# Start queue worker with proper configuration
php artisan queue:work \
    --queue=default,reports \
    --timeout=300 \
    --memory=512 \
    --tries=3 \
    --max-time=3600 \
    --daemon

echo "Queue worker stopped."
