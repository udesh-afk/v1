#!/bin/bash

# Script to check KTC students login status
# Run this directly on the production server

echo "🔍 Checking KTC Students Login Status"
echo "====================================="
echo ""

cd /var/www/map-hms || {
    echo "❌ Directory /var/www/map-hms not found. Trying /var/www/html..."
    cd /var/www/html || {
        echo "❌ Neither directory found. Please run from project root."
        exit 1
    }
}

php artisan ktc:check-students-login

