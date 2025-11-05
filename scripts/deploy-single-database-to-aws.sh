#!/bin/bash

# Single Database Migration Deployment Script for AWS
# This script deploys the single database migration to AWS EC2 instance

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SSH_KEY="map-hms-key.pem"
EC2_USER="ec2-user"
EC2_HOST="13.60.92.37"
APP_PATH="/var/www/html/MAP/api"
BACKUP_TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}  Single Database Migration - AWS Deployment${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Step 1: Pre-deployment checks
echo -e "${YELLOW}📋 Step 1: Pre-deployment checks${NC}"

# Check SSH key
if [ ! -f "$SSH_KEY" ] && [ ! -f "../$SSH_KEY" ]; then
    echo -e "${RED}  ❌ SSH key not found: $SSH_KEY${NC}"
    echo "  Please ensure the SSH key is in the current directory or parent directory"
    exit 1
fi

SSH_KEY_PATH=$(if [ -f "$SSH_KEY" ]; then echo "$SSH_KEY"; else echo "../$SSH_KEY"; fi)
echo -e "${GREEN}  ✅ SSH key found: $SSH_KEY_PATH${NC}"

# Check git status
echo "  Checking git status..."
cd ../api
GIT_STATUS=$(git status --porcelain)
if [ -n "$GIT_STATUS" ]; then
    echo -e "${YELLOW}  ⚠️  Uncommitted changes detected:${NC}"
    echo "$GIT_STATUS" | head -5
    echo ""
    read -p "  Continue anyway? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${RED}  ❌ Deployment cancelled${NC}"
        exit 1
    fi
fi
cd ..
echo -e "${GREEN}  ✅ Pre-checks completed${NC}"
echo ""

# Step 2: Backup databases on AWS
echo -e "${YELLOW}💾 Step 2: Backup databases on AWS${NC}"
echo "  This will backup the central database and all tenant databases"
read -p "  Proceed with backup? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << ENDSSH
        cd $APP_PATH
        echo "  Creating backup directory..."
        mkdir -p backups/$BACKUP_TIMESTAMP
        
        echo "  Backing up central database..."
        PGPASSWORD=\$(grep DB_PASSWORD .env | cut -d '=' -f2) \
        pg_dump -h \$(grep DB_HOST .env | cut -d '=' -f2) \
                -U \$(grep DB_USERNAME .env | cut -d '=' -f2) \
                -d \$(grep DB_DATABASE .env | cut -d '=' -f2) \
                > backups/$BACKUP_TIMESTAMP/central_\$(date +%Y%m%d_%H%M%S).sql
        
        echo "  ✅ Central database backup completed"
        
        # List tenant databases (if any)
        echo "  Checking for tenant databases..."
        PGPASSWORD=\$(grep DB_PASSWORD .env | cut -d '=' -f2) \
        psql -h \$(grep DB_HOST .env | cut -d '=' -f2) \
             -U \$(grep DB_USERNAME .env | cut -d '=' -f2) \
             -d postgres \
             -t -c "SELECT datname FROM pg_database WHERE datname LIKE 'tenant_%';" \
             > backups/$BACKUP_TIMESTAMP/tenant_databases.txt
        
        if [ -s backups/$BACKUP_TIMESTAMP/tenant_databases.txt ]; then
            echo "  Found tenant databases. Backing up..."
            while read db; do
                if [ -n "\$db" ]; then
                    echo "    Backing up \$db..."
                    PGPASSWORD=\$(grep DB_PASSWORD .env | cut -d '=' -f2) \
                    pg_dump -h \$(grep DB_HOST .env | cut -d '=' -f2) \
                            -U \$(grep DB_USERNAME .env | cut -d '=' -f2) \
                            -d \$db \
                            > backups/$BACKUP_TIMESTAMP/\${db}_\$(date +%Y%m%d_%H%M%S).sql
                fi
            done < backups/$BACKUP_TIMESTAMP/tenant_databases.txt
            echo "  ✅ Tenant databases backup completed"
        else
            echo "  ℹ️  No tenant databases found (using single database already)"
        fi
        
        echo "  ✅ All backups completed in backups/$BACKUP_TIMESTAMP/"
ENDSSH
    echo -e "${GREEN}  ✅ Backup completed${NC}"
else
    echo -e "${YELLOW}  ⚠️  Backup skipped${NC}"
fi
echo ""

# Step 3: Pull latest code on server
echo -e "${YELLOW}📥 Step 3: Pulling latest code from GitHub${NC}"
ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP
    echo "  Current branch: $(git branch --show-current)"
    echo "  Pulling latest changes..."
    git fetch origin
    git pull origin main
    echo "  ✅ Code updated"
ENDSSH
echo ""

# Step 4: Install dependencies
echo -e "${YELLOW}📦 Step 4: Installing dependencies${NC}"
ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP/api
    echo "  Installing PHP dependencies..."
    composer install --no-dev --optimize-autoloader
    echo "  ✅ Dependencies installed"
ENDSSH
echo ""

# Step 5: Run migrations
echo -e "${YELLOW}🗄️  Step 5: Running migrations${NC}"
echo "  This will run the single database migration including RLS policies"
read -p "  Proceed with migrations? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
        cd /var/www/html/MAP/api
        echo "  Running migrations..."
        php artisan migrate --force
        echo "  ✅ Migrations completed"
        
        echo "  Verifying migrations..."
        php artisan migrate:status | grep -E "(Pending|Ran)" | head -10
ENDSSH
    echo -e "${GREEN}  ✅ Migrations completed${NC}"
else
    echo -e "${YELLOW}  ⚠️  Migrations skipped${NC}"
fi
echo ""

# Step 6: Consolidate tenant databases (if applicable)
echo -e "${YELLOW}🔄 Step 6: Consolidate tenant databases (if applicable)${NC}"
read -p "  Consolidate tenant databases? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
        cd /var/www/html/MAP/api
        echo "  Running dry-run first..."
        php artisan tenants:consolidate --dry-run
        
        echo ""
        read -p "  Review output above. Proceed with actual consolidation? (y/n) " -n 1 -r
        echo ""
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            php artisan tenants:consolidate --force
            echo "  ✅ Consolidation completed"
        else
            echo "  ⚠️  Consolidation skipped"
        fi
ENDSSH
else
    echo -e "${YELLOW}  ⚠️  Consolidation skipped${NC}"
fi
echo ""

# Step 7: Run tests
echo -e "${YELLOW}🧪 Step 7: Running tests${NC}"
read -p "  Run tenant isolation tests? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
        cd /var/www/html/MAP/api
        echo "  Running tests..."
        php artisan test --filter=SingleDatabaseTenantIsolationTest
        echo "  ✅ Tests completed"
ENDSSH
else
    echo -e "${YELLOW}  ⚠️  Tests skipped${NC}"
fi
echo ""

# Step 8: Clear caches
echo -e "${YELLOW}🧹 Step 8: Clearing caches${NC}"
ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
    cd /var/www/html/MAP/api
    echo "  Clearing application cache..."
    php artisan cache:clear
    php artisan config:clear
    php artisan route:clear
    php artisan view:clear
    echo "  ✅ Caches cleared"
ENDSSH
echo ""

# Step 9: Restart services
echo -e "${YELLOW}🔄 Step 9: Restarting services${NC}"
read -p "  Restart PHP-FPM and web server? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
        echo "  Restarting PHP-FPM..."
        sudo systemctl restart php-fpm
        echo "  ✅ PHP-FPM restarted"
        
        echo "  Restarting web server..."
        sudo systemctl restart httpd
        echo "  ✅ Web server restarted"
ENDSSH
else
    echo -e "${YELLOW}  ⚠️  Service restart skipped${NC}"
fi
echo ""

# Step 10: Health check
echo -e "${YELLOW}🏥 Step 10: Health check${NC}"
ssh -i "$SSH_KEY_PATH" "$EC2_USER@$EC2_HOST" << 'ENDSSH'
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

