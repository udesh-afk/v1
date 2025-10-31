#!/bin/bash

echo "🧪 Testing Admin Panel Access..."
echo ""

# Test 1: Check if admin panel redirects to login
echo "Test 1: Unauthenticated access should redirect to login"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" https://admin.mapservices.in/admin)
if [ "$RESPONSE" = "302" ]; then
    echo "✅ PASS: Got 302 redirect (expected)"
else
    echo "❌ FAIL: Got $RESPONSE (expected 302)"
fi
echo ""

# Test 2: Check role loading via SSH
echo "Test 2: Verify user roles are loading correctly"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan tinker --execute=\"
\\\$u = \\App\\Models\\User::where('email','admin@mapservices.in')->first();
if (\\\$u) {
    echo 'User: ' . \\\$u->email . PHP_EOL;
    echo 'Connection: ' . \\\$u->getConnectionName() . PHP_EOL;
    echo 'Has Super Admin: ' . (\\\$u->hasRole('Super Admin') ? 'YES' : 'NO') . PHP_EOL;
    echo 'Roles: ' . \\\$u->roles->pluck('name')->join(', ') . PHP_EOL;
} else {
    echo 'User not found' . PHP_EOL;
}
\""
echo ""

# Test 3: Check canAccessPanel
echo "Test 3: Verify canAccessPanel method"
ssh -i map-hms-key.pem ec2-user@13.60.92.37 "sudo docker exec map-hms-app php artisan tinker --execute=\"
\\\$u = \\App\\Models\\User::where('email','admin@mapservices.in')->first();
\\\$panel = \\Filament\\Facades\\Filament::getPanel('admin');
if (\\\$u && \\\$panel) {
    echo 'canAccessPanel: ' . (\\\$u->canAccessPanel(\\\$panel) ? 'YES' : 'NO') . PHP_EOL;
    echo 'Panel guard: ' . \\\$panel->getAuthGuard() . PHP_EOL;
} else {
    echo 'User or panel not found' . PHP_EOL;
}
\""
echo ""

echo "✅ All diagnostic tests completed!"


