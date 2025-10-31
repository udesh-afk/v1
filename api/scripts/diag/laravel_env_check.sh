#!/bin/bash

# Laravel Environment Check Script
# Purpose: Comprehensive diagnostic for HMS AWS ALB/HTTPS issues

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 HMS Laravel Environment Diagnostic${NC}"
echo "=================================="
echo ""

# Step 1: Clear caches
echo -e "${YELLOW}📋 Step 1: Clearing Laravel caches...${NC}"
php artisan config:clear
php artisan route:clear
php artisan cache:clear
echo -e "${GREEN}✅ Caches cleared${NC}"
echo ""

# Step 2: Run diagnostic command
echo -e "${YELLOW}📋 Step 2: Running environment diagnostic...${NC}"
php artisan hms:diag:env
echo ""

# Step 3: Check admin routes
echo -e "${YELLOW}📋 Step 3: Checking admin routes...${NC}"
php artisan route:list --path=admin -v
echo ""

# Step 4: Check session storage permissions
echo -e "${YELLOW}📋 Step 4: Checking session storage permissions...${NC}"
php artisan tinker --execute="echo is_writable(storage_path('framework/sessions')) ? 'sessions:ok' : 'sessions:ro', PHP_EOL;"
echo ""

# Step 5: Check bootstrap cache
echo -e "${YELLOW}📋 Step 5: Checking bootstrap cache...${NC}"
echo "Bootstrap cache directory:"
ls -la bootstrap/cache/
echo ""

if [ -f "bootstrap/cache/config.php" ]; then
    echo "Config cache file details:"
    stat bootstrap/cache/config.php
else
    echo -e "${YELLOW}⚠️  No config cache file found${NC}"
fi
echo ""

# Step 6: Check environment variables
echo -e "${YELLOW}📋 Step 6: Checking key environment variables...${NC}"
echo "APP_URL: $(grep APP_URL .env | cut -d'=' -f2-)"
echo "SESSION_DOMAIN: $(grep SESSION_DOMAIN .env | cut -d'=' -f2-)"
echo "SESSION_SECURE_COOKIE: $(grep SESSION_SECURE_COOKIE .env | cut -d'=' -f2-)"
echo "FORCE_HTTPS: $(grep FORCE_HTTPS .env | cut -d'=' -f2-)"
echo "DEBUG_403: $(grep DEBUG_403 .env | cut -d'=' -f2-)"
echo ""

# Step 7: Check Filament panel configuration
echo -e "${YELLOW}📋 Step 7: Checking Filament panel configuration...${NC}"
php artisan tinker --execute="
\$panels = config('filament.panels', []);
foreach (\$panels as \$id => \$config) {
    echo 'Panel: ' . \$id . PHP_EOL;
    echo '  Path: ' . (\$config['path'] ?? '/') . PHP_EOL;
    echo '  Guard: ' . (\$config['auth_guard'] ?? 'web') . PHP_EOL;
}
"
echo ""

# Step 8: Check user authentication
echo -e "${YELLOW}📋 Step 8: Checking admin user...${NC}"
php artisan tinker --execute="
\$user = \\App\\Models\\User::where('email', 'admin@mapservices.in')->first();
if (\$user) {
    echo 'User found: ' . \$user->email . PHP_EOL;
    echo 'Has Super Admin role: ' . (\$user->hasRole('Super Admin') ? 'Yes' : 'No') . PHP_EOL;
    \$panel = new \\Filament\\Panel(app());
    \$panel->id('admin');
    echo 'Can access admin panel: ' . (\$user->canAccessPanel(\$panel) ? 'Yes' : 'No') . PHP_EOL;
} else {
    echo 'Admin user not found' . PHP_EOL;
}
"
echo ""

echo -e "${GREEN}✅ Diagnostic complete!${NC}"
echo ""
echo -e "${BLUE}📋 Next Steps:${NC}"
echo "1. Test session persistence: curl https://admin.mapservices.in/__diag/session-ping"
echo "2. Test admin diagnostics: curl -H 'Cookie: [session-cookie]' https://admin.mapservices.in/__diag/admin"
echo "3. Review the JSON output above for configuration issues"
echo ""
echo -e "${YELLOW}⚠️  Common Issues to Check:${NC}"
echo "- If app_url shows http://13.60.92.37 → config cache stale or env override"
echo "- If session sticky test fails → filesystem perms on storage/framework/sessions"
echo "- If headers show x-forwarded-proto: https but URLs render http → FORCE_HTTPS=true needed"
echo "- If Filament guard ≠ web or canAccessPanel=false → align panel guard and user roles"
echo "- If everything green but still 302 loop → cookie domain mismatch"



