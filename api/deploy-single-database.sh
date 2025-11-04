#!/bin/bash

# Single Database Migration Deployment Script
# This script automates the deployment process for single database migration

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="./backups/${TIMESTAMP}"
DRY_RUN=${DRY_RUN:-false}

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Single Database Migration Deployment${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Step 1: Pre-deployment checks
echo "Step 1: Pre-deployment checks..."
echo ""

# Check if we're in the right directory
if [ ! -f "artisan" ]; then
    print_error "artisan file not found. Please run this script from the Laravel root directory."
    exit 1
fi
print_status "Laravel application found"

# Check if database connection works
if php artisan migrate:status > /dev/null 2>&1; then
    print_status "Database connection verified"
else
    print_warning "Database connection check failed. Please verify database credentials."
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Check if backup directory exists
if [ ! -d "$BACKUP_DIR" ]; then
    mkdir -p "$BACKUP_DIR"
    print_status "Created backup directory: $BACKUP_DIR"
fi

echo ""
echo "Step 2: Database backup..."
echo ""

# Backup central database
if [ "$DRY_RUN" = false ]; then
    print_warning "⚠ CRITICAL: Backing up databases..."
    echo "Please ensure you have proper database credentials configured."
    echo ""
    read -p "Backup central database? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        # Note: Adjust these commands based on your database setup
        echo "Backup command would run here..."
        echo "pg_dump -h localhost -U map_user -d map_central > ${BACKUP_DIR}/central_${TIMESTAMP}.sql"
        print_status "Backup completed (simulated)"
    fi
else
    print_warning "DRY RUN: Skipping backup"
fi

echo ""
echo "Step 3: Run migrations..."
echo ""

if [ "$DRY_RUN" = false ]; then
    read -p "Run migrations? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        php artisan migrate --force
        print_status "Migrations completed"
    else
        print_warning "Skipping migrations"
    fi
else
    print_warning "DRY RUN: Would run: php artisan migrate --force"
fi

echo ""
echo "Step 4: Run tests..."
echo ""

if [ "$DRY_RUN" = false ]; then
    read -p "Run tenant isolation tests? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        php artisan test --filter=SingleDatabaseTenantIsolationTest
        print_status "Tests completed"
    else
        print_warning "Skipping tests"
    fi
else
    print_warning "DRY RUN: Would run: php artisan test --filter=SingleDatabaseTenantIsolationTest"
fi

echo ""
echo "Step 5: Consolidate existing data (if applicable)..."
echo ""

if [ "$DRY_RUN" = false ]; then
    read -p "Consolidate tenant databases? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Running dry-run first..."
        php artisan tenants:consolidate --dry-run
        echo ""
        read -p "Proceed with actual consolidation? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            php artisan tenants:consolidate --force
            print_status "Data consolidation completed"
        else
            print_warning "Skipping consolidation"
        fi
    else
        print_warning "Skipping data consolidation"
    fi
else
    print_warning "DRY RUN: Would run: php artisan tenants:consolidate --dry-run"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Deployment Summary${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Backup directory: $BACKUP_DIR"
echo "Timestamp: $TIMESTAMP"
if [ "$DRY_RUN" = true ]; then
    echo "Mode: DRY RUN (no changes made)"
else
    echo "Mode: PRODUCTION"
fi
echo ""
print_status "Deployment script completed!"
echo ""
echo "Next steps:"
echo "1. Verify tenant isolation works correctly"
echo "2. Test onboarding flow"
echo "3. Test API endpoints"
echo "4. Monitor logs for errors"
echo "5. Monitor performance"
echo ""

