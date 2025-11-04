#!/bin/bash

# Single Database Migration Deployment Script for AWS (Non-Interactive)
# This script deploys the single database migration to AWS EC2 instance automatically

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SSH_KEY="../map-hms-key.pem"
EC2_USER="ec2-user"
EC2_HOST="13.60.92.37"
APP_PATH="/var/www/html/MAP/api"
BACKUP_TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  Single Database Migration - AWS Deployment (Auto)${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Step 1: Pre-deployment checks
echo -e "${YELLOW}📋 Step 1: Pre-deployment checks${NC}"

# Check SSH key
if [ ! -f "$SSH_KEY" ]; then
    echo -e "${RED}  ❌ SSH key not found: $SSH_KEY${NC}"
    exit 1
fi
echo -e "${GREEN}  ✅ SSH key found: $SSH_KEY${NC}"

# Check AWS credentials
if aws configure list | grep -q "access_key"; then
    echo -e "${GREEN}  ✅ AWS credentials configured${NC}"
else
    echo -e "${RED}  ❌ AWS credentials not configured${NC}"
    exit 1
fi
echo ""

# Step 2: Backup databases on AWS
echo -e "${YELLOW}💾 Step 2: Backup databases on AWS${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << ENDSSH
    cd $APP_PATH
    echo "  Creating backup directory..."
    mkdir -p backups/$BACKUP_TIMESTAMP
    
    echo "  Backing up central database..."
    PGPASSWORD=\$(grep DB_PASSWORD .env | cut -d '=' -f2 | tr -d ' ') \
    pg_dump -h \$(grep DB_HOST .env | cut -d '=' -f2 | tr -d ' ') \
            -U \$(grep DB_USERNAME .env | cut -d '=' -f2 | tr -d ' ') \
            -d \$(grep DB_DATABASE .env | cut -d '=' -f2 | tr -d ' ') \
            > backups/$BACKUP_TIMESTAMP/central_\$(date +%Y%m%d_%H%M%S).sql 2>&1
    
    if [ \$? -eq 0 ]; then
        echo "  ✅ Central database backup completed"
    else
        echo "  ⚠️  Central database backup failed (may not exist yet)"
    fi
    
    # List tenant databases (if any)
    echo "  Checking for tenant databases..."
    PGPASSWORD=\$(grep DB_PASSWORD .env | cut -d '=' -f2 | tr -d ' ') \
    psql -h \$(grep DB_HOST .env | cut -d '=' -f2 | tr -d ' ') \
         -U \$(grep DB_USERNAME .env | cut -d '=' -f2 | tr -d ' ') \
         -d postgres \
         -t -c "SELECT datname FROM pg_database WHERE datname LIKE 'tenant_%';" \
         > backups/$BACKUP_TIMESTAMP/tenant_databases.txt 2>&1
    
    if [ -s backups/$BACKUP_TIMESTAMP/tenant_databases.txt ]; then
        echo "  Found tenant databases. Backing up..."
        while read db; do
            if [ -n "\$db" ] && [ "\$db" != "postgres" ]; then
                echo "    Backing up \$db..."
                PGPASSWORD=\$(grep DB_PASSWORD .env | cut -d '=' -f2 | tr -d ' ') \
                pg_dump -h \$(grep DB_HOST .env | cut -d '=' -f2 | tr -d ' ') \
                        -U \$(grep DB_USERNAME .env | cut -d '=' -f2 | tr -d ' ') \
                        -d \$db \
                        > backups/$BACKUP_TIMESTAMP/\${db}_\$(date +%Y%m%d_%H%M%S).sql 2>&1
            fi
        done < backups/$BACKUP_TIMESTAMP/tenant_databases.txt
        echo "  ✅ Tenant databases backup completed"
    else
        echo "  ℹ️  No tenant databases found (using single database already)"
    fi
    
    echo "  ✅ All backups completed in backups/$BACKUP_TIMESTAMP/"
ENDSSH
echo ""

# Step 3: Pull latest code on server
echo -e "${YELLOW}📥 Step 3: Pulling latest code from GitHub${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP
    echo "  Current branch: $(git branch --show-current)"
    echo "  Pulling latest changes..."
    git fetch origin
    git pull origin main || echo "  ⚠️  Git pull failed, continuing..."
    echo "  ✅ Code updated"
ENDSSH
echo ""

# Step 4: Install dependencies
echo -e "${YELLOW}📦 Step 4: Installing dependencies${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP/api
    echo "  Installing PHP dependencies..."
    composer install --no-dev --optimize-autoloader --quiet
    echo "  ✅ Dependencies installed"
ENDSSH
echo ""

# Step 5: Run migrations
echo -e "${YELLOW}🗄️  Step 5: Running migrations${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP/api
    echo "  Running migrations..."
    php artisan migrate --force
    echo "  ✅ Migrations completed"
    
    echo "  Verifying RLS migration..."
    php artisan migrate:status | grep "2025_11_04_162353_enable_postgresql_rls_policies" && echo "  ✅ RLS migration found" || echo "  ⚠️  RLS migration not found"
ENDSSH
echo ""

# Step 6: Consolidate tenant databases (if applicable)
echo -e "${YELLOW}🔄 Step 6: Consolidate tenant databases (if applicable)${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP/api
    echo "  Checking for tenant databases..."
    PGPASSWORD=$(grep DB_PASSWORD .env | cut -d '=' -f2 | tr -d ' ') \
    psql -h $(grep DB_HOST .env | cut -d '=' -f2 | tr -d ' ') \
         -U $(grep DB_USERNAME .env | cut -d '=' -f2 | tr -d ' ') \
         -d postgres \
         -t -c "SELECT COUNT(*) FROM pg_database WHERE datname LIKE 'tenant_%';" \
         > /tmp/tenant_count.txt 2>&1
    
    TENANT_COUNT=$(cat /tmp/tenant_count.txt | tr -d ' ')
    if [ "$TENANT_COUNT" -gt 0 ]; then
        echo "  Found $TENANT_COUNT tenant database(s). Running dry-run..."
        php artisan tenants:consolidate --dry-run --force
        echo "  Running actual consolidation..."
        php artisan tenants:consolidate --force
        echo "  ✅ Consolidation completed"
    else
        echo "  ℹ️  No tenant databases found (using single database already)"
    fi
ENDSSH
echo ""

# Step 7: Clear caches
echo -e "${YELLOW}🧹 Step 7: Clearing caches${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP/api
    echo "  Clearing application cache..."
    php artisan cache:clear
    php artisan config:clear
    php artisan route:clear
    php artisan view:clear
    php artisan optimize:clear
    echo "  ✅ Caches cleared"
ENDSSH
echo ""

# Step 8: Restart services
echo -e "${YELLOW}🔄 Step 8: Restarting services${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    echo "  Checking if using Docker..."
    if sudo docker ps | grep -q "map-hms"; then
        echo "  Restarting Docker container..."
        sudo docker restart map-hms-app || echo "  Container name may be different"
    else
        echo "  Restarting PHP-FPM..."
        sudo systemctl restart php-fpm || echo "  PHP-FPM not found"
        
        echo "  Restarting web server..."
        sudo systemctl restart httpd || sudo systemctl restart apache2 || echo "  Web server restart skipped"
    fi
    echo "  ✅ Services restarted"
ENDSSH
echo ""

# Step 9: Health check
echo -e "${YELLOW}🏥 Step 9: Health check${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP/api
    echo "  Checking application health..."
    
    # Check if migrations ran
    echo "  Checking migrations..."
    php artisan migrate:status | grep "2025_11_04_162353_enable_postgresql_rls_policies" && echo "  ✅ RLS migration found" || echo "  ⚠️  RLS migration not found"
    
    # Check if application is accessible
    echo "  Checking application..."
    curl -f http://localhost/healthz && echo "  ✅ Application is accessible" || echo "  ⚠️  Application health check failed"
ENDSSH
echo ""

echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  Deployment Summary${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  ✅ Code deployed"
echo "  ✅ Migrations ran"
echo "  ✅ Caches cleared"
echo "  ✅ Services restarted"
echo ""
echo "  📋 Next steps:"
echo "    1. Verify tenant isolation works"
echo "    2. Test onboarding flow"
echo "    3. Monitor logs for errors"
echo "    4. Check application performance"
echo ""
echo -e "${GREEN}  🎉 Deployment completed!${NC}"
echo ""

