#!/bin/bash
# Comprehensive 403 Diagnostic Script

echo "=== 403 Error Diagnostic Script ==="
echo ""

# Check if ValidateTenantAccess middleware is properly configured
echo "1. Checking ValidateTenantAccess middleware configuration..."
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app grep -A 10 'centralPaths' /var/www/html/app/Http/Middleware/ValidateTenantAccess.php"
echo ""

# Check AuthServiceProvider for gates
echo "2. Checking AuthServiceProvider gates..."
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app grep -A 50 'public function boot' /var/www/html/app/Providers/AuthServiceProvider.php | head -60"
echo ""

# Check if there are any policies defined
echo "3. Checking for Filament policies..."
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app find /var/www/html/app/Policies -name '*.php' -type f"
echo ""

# Check AdminPanelProvider middleware
echo "4. Checking AdminPanelProvider middleware stack..."
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app grep -A 20 'authMiddleware' /var/www/html/app/Providers/Filament/AdminPanelProvider.php"
echo ""

# Check for any global middleware that might be applied
echo "5. Checking global middleware in bootstrap/app.php..."
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app grep -B 5 -A 15 'withMiddleware' /var/www/html/bootstrap/app.php | head -30"
echo ""

# Check recent Laravel logs for 403 errors
echo "6. Checking recent Laravel logs..."
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app tail -100 /var/www/html/storage/logs/laravel.log | grep -A 5 -B 5 '403\|Forbidden\|Access denied' | tail -30"
echo ""

# Test user's authentication and panel access
echo "7. Testing user authentication and panel access..."
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan hms:auth:diag --user=24"
echo ""

# Check if there's a viewFilament gate
echo "8. Checking viewFilament gate definition..."
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app grep -n 'viewFilament' /var/www/html/app/Providers/AuthServiceProvider.php"
echo ""

echo "=== Diagnostic Complete ==="



