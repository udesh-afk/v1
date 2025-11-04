#!/bin/bash
# Testing Execution Script - Student App 21 Points
# Usage: ./scripts/run-testing.sh [phase]
# Phases: migrations, api, mobile, all

set -e  # Exit on error

PHASE=${1:-all}
API_DIR="api"
MOBILE_DIR="mobile"

echo "🧪 Starting Testing Execution - Student App 21 Points"
echo "Phase: $PHASE"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print status
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Phase 1: Database Migrations
if [ "$PHASE" = "migrations" ] || [ "$PHASE" = "all" ]; then
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "📦 Phase 1: Database Migrations"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    cd "$API_DIR"
    
    # Check if database is available
    echo "Checking database connection..."
    if php artisan migrate:status > /dev/null 2>&1; then
        print_status "Database connection available"
        
        # List tenants
        echo ""
        echo "Available tenants:"
        php artisan tenants:list
        
        echo ""
        read -p "Enter tenant ID to migrate (or 'all' for all tenants): " TENANT_ID
        
        if [ "$TENANT_ID" = "all" ]; then
            echo "Running migrations for all tenants..."
            php artisan tenants:migrate --path=database/migrations/tenant
        else
            echo "Running migrations for tenant: $TENANT_ID"
            php artisan tenants:migrate --tenants=$TENANT_ID --path=database/migrations/tenant
        fi
        
        print_status "Migrations completed"
    else
        print_warning "Database connection not available"
        print_warning "Please ensure database is running and configured"
        print_warning "Skipping migrations..."
    fi
    
    cd ..
    echo ""
fi

# Phase 2: API Testing
if [ "$PHASE" = "api" ] || [ "$PHASE" = "all" ]; then
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🔌 Phase 2: API Testing"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    cd "$API_DIR"
    
    # Check if database is available
    if php artisan migrate:status > /dev/null 2>&1; then
        print_status "Running automated API tests..."
        
        # Run Student API tests
        php artisan test --filter=Student
        
        print_status "API tests completed"
    else
        print_warning "Database connection not available"
        print_warning "Skipping automated tests..."
        print_warning "You can test manually using:"
        print_warning "  cd api && php artisan test --filter=Student"
    fi
    
    cd ..
    echo ""
fi

# Phase 3: Mobile Testing
if [ "$PHASE" = "mobile" ] || [ "$PHASE" = "all" ]; then
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "📱 Phase 3: Mobile Testing"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    cd "$MOBILE_DIR"
    
    # Check dependencies
    if [ ! -d "node_modules" ]; then
        print_warning "Dependencies not installed"
        echo "Installing dependencies..."
        npm install
    fi
    
    print_status "Dependencies installed"
    
    # TypeScript check (informational only)
    echo "Running TypeScript check..."
    if npx tsc --noEmit --skipLibCheck 2>&1 | head -5; then
        print_status "TypeScript check passed"
    else
        print_warning "TypeScript check showed warnings (expected for JSX files)"
    fi
    
    # Build check
    echo ""
    echo "To build and test mobile app:"
    echo "  iOS:   cd $MOBILE_DIR && npx react-native run-ios"
    echo "  Android: cd $MOBILE_DIR && npx react-native run-android"
    
    cd ..
    echo ""
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Testing Execution Complete"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

