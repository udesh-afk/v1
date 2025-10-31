#!/bin/bash

################################################################################
# MAP HMS - Fix 403/500 Errors Deployment Script
# 
# This script deploys critical fixes to AWS for:
# 1. Role/Permission model database connections
# 2. ValidateTenantAccess middleware path matching
# 3. Cache clearing
# 4. Demo data seeding
#
# Usage: ./fix-403-errors-deploy.sh
################################################################################

set -e  # Exit on error

echo "╔════════════════════════════════════════════════════════════════════════╗"
echo "║         MAP HMS - Critical 403/500 Error Fixes Deployment             ║"
echo "╚════════════════════════════════════════════════════════════════════════╝"
echo ""

# Configuration
AWS_HOST="13.60.92.37"
SSH_KEY="map-hms-key.pem"
CONTAINER="map-hms-app"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check SSH key exists
if [ ! -f "$SSH_KEY" ]; then
    log_error "SSH key not found: $SSH_KEY"
    echo "Please ensure the SSH key is in the current directory"
    exit 1
fi

echo ""
log_info "Starting deployment to AWS..."
echo ""

# Step 1: Upload fixed files to AWS
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 1: Uploading Fixed Files"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

log_info "Uploading Role.php..."
scp -i "$SSH_KEY" api/app/Models/Role.php ec2-user@${AWS_HOST}:/tmp/Role.php
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker cp /tmp/Role.php ${CONTAINER}:/var/www/html/app/Models/Role.php"
log_success "Role.php uploaded"

log_info "Uploading Permission.php..."
scp -i "$SSH_KEY" api/app/Models/Permission.php ec2-user@${AWS_HOST}:/tmp/Permission.php
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker cp /tmp/Permission.php ${CONTAINER}:/var/www/html/app/Models/Permission.php"
log_success "Permission.php uploaded"

log_info "Uploading ValidateTenantAccess.php..."
scp -i "$SSH_KEY" api/app/Http/Middleware/ValidateTenantAccess.php ec2-user@${AWS_HOST}:/tmp/ValidateTenantAccess.php
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker cp /tmp/ValidateTenantAccess.php ${CONTAINER}:/var/www/html/app/Http/Middleware/ValidateTenantAccess.php"
log_success "ValidateTenantAccess.php uploaded"

echo ""

# Step 2: Clear all caches
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 2: Clearing All Caches"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

log_info "Clearing application cache..."
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan cache:clear"
log_success "Application cache cleared"

log_info "Clearing config cache..."
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan config:clear"
log_success "Config cache cleared"

log_info "Clearing route cache..."
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan route:clear"
log_success "Route cache cleared"

log_info "Clearing view cache..."
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan view:clear"
log_success "View cache cleared"

log_info "Clearing permission cache..."
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan permission:cache-reset"
log_success "Permission cache cleared"

log_info "Optimizing application..."
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan optimize:clear"
log_success "Application optimized"

echo ""

# Step 3: Verify database connection
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 3: Verifying Database Configuration"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

log_info "Checking database connection..."
DB_CONNECTION=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo config('database.default');\"" 2>/dev/null | tail -n 1)
log_info "Database connection: $DB_CONNECTION"

if [ "$DB_CONNECTION" = "pgsql" ]; then
    log_success "Database connection is correct (PostgreSQL)"
else
    log_warning "Database connection is: $DB_CONNECTION (expected: pgsql)"
fi

echo ""

# Step 4: Check and seed roles/permissions
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 4: Checking Roles & Permissions"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

log_info "Checking if roles exist..."
ROLE_COUNT=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\Role::count();\"" 2>/dev/null | tail -n 1)
log_info "Found $ROLE_COUNT roles in database"

if [ "$ROLE_COUNT" -lt 5 ]; then
    log_warning "Insufficient roles found. Seeding roles and permissions..."
    ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan db:seed --class=RolesAndPermissionsSeeder"
    log_success "Roles and permissions seeded"
else
    log_success "Roles already exist"
fi

echo ""

# Step 5: Check tenants and demo data
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 5: Checking Tenants & Demo Data"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

log_info "Checking tenant count..."
TENANT_COUNT=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\Tenant::count();\"" 2>/dev/null | tail -n 1)
log_info "Found $TENANT_COUNT tenant(s) in database"

if [ "$TENANT_COUNT" -eq 0 ]; then
    log_warning "No tenants found. Creating demo tenant..."
    ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan db:seed --class=DemoTenantSeeder"
    log_success "Demo tenant created"
else
    log_success "Tenants exist"
fi

log_info "Checking user count..."
USER_COUNT=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\User::count();\"" 2>/dev/null | tail -n 1)
log_info "Found $USER_COUNT user(s) in database"

echo ""

# Step 6: Verify Super Admin user
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 6: Verifying Super Admin User"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

log_info "Checking for Super Admin user..."
ADMIN_CHECK=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\User::whereHas('roles', function(\\\$q) { \\\$q->where('name', 'Super Admin'); })->count();\"" 2>/dev/null | tail -n 1)
if [ "$ADMIN_CHECK" -ge 1 ]; then
    log_success "Found $ADMIN_CHECK Super Admin user(s)"
else
    log_warning "No Super Admin users found. You may need to assign the role manually."
fi

echo ""

# Step 7: Final verification
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 7: Final Verification"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

log_info "Testing Role model connection..."
ROLE_TEST=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo (new \\App\\Models\\Role)->getConnectionName() ?? 'default';\"" 2>/dev/null | tail -n 1)
log_info "Role connection: $ROLE_TEST"

log_info "Testing role loading..."
ROLE_LIST=$(ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec ${CONTAINER} php artisan tinker --execute=\"echo \\App\\Models\\Role::count();\"" 2>/dev/null | tail -n 1)
log_success "Successfully loaded $ROLE_LIST roles from database"

echo ""
echo "╔════════════════════════════════════════════════════════════════════════╗"
echo "║                      DEPLOYMENT COMPLETED                              ║"
echo "╚════════════════════════════════════════════════════════════════════════╝"
echo ""

log_success "All fixes have been deployed successfully!"
echo ""
echo "Next Steps:"
echo "  1. Test admin panel login: https://admin.mapservices.in/admin/login"
echo "  2. Use credentials from ADMIN_CREDENTIALS.md"
echo "  3. Run verification script: ./verify-403-fixes.sh"
echo ""
echo "If you still encounter issues, check logs:"
echo "  ssh -i $SSH_KEY ec2-user@${AWS_HOST} \"sudo docker exec ${CONTAINER} tail -100 /var/www/html/storage/logs/laravel.log\""
echo ""




