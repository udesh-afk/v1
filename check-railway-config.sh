#!/bin/bash
# Railway Configuration Checker
# Verifies all required services and variables are set

cd "$(dirname "$0")/api"

echo "🔍 Railway Configuration Checker"
echo "================================"
echo ""

# Check CLI
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not installed"
    exit 1
fi
echo "✅ Railway CLI installed"

# Check login
if ! railway whoami > /dev/null 2>&1; then
    echo "❌ Not logged in"
    exit 1
fi
echo "✅ Logged in: $(railway whoami)"

# Check project
PROJECT=$(railway status 2>&1 | grep 'Project:' | awk '{print $2}')
echo "✅ Project: $PROJECT"
echo ""

echo "📋 Checking Environment Variables..."
echo "-----------------------------------"
echo ""

# Get all variables
VARS=$(railway variables 2>&1)

# Check required variables
MISSING=0

check_var() {
    local var=$1
    local description=$2
    if echo "$VARS" | grep -q "║ $var"; then
        echo "✅ $var - $description"
        return 0
    else
        echo "❌ $var - $description - MISSING"
        ((MISSING++))
        return 1
    fi
}

check_var_optional() {
    local var=$1
    local description=$2
    if echo "$VARS" | grep -q "║ $var"; then
        echo "✅ $var - $description"
        return 0
    else
        echo "⚠️  $var - $description - Not set"
        return 1
    fi
}

# Required variables
check_var "APP_KEY" "Application encryption key"
HAS_DB=$(check_var "DATABASE_URL" "PostgreSQL connection (from PostgreSQL service)")
HAS_REDIS=$(check_var "REDIS_URL" "Redis connection (from Redis service)")
check_var "AWS_ACCESS_KEY_ID" "AWS S3 access key"
check_var "AWS_SECRET_ACCESS_KEY" "AWS S3 secret key"
check_var "AWS_BUCKET" "AWS S3 bucket name"
check_var "AWS_DEFAULT_REGION" "AWS region"

echo ""
echo "📦 Optional Variables (Recommended):"
echo "-----------------------------------"
echo ""

check_var_optional "SENDGRID_API_KEY" "Email sending"
check_var_optional "MSG91_AUTH_KEY" "SMS sending"
check_var_optional "RAZORPAY_KEY_ID" "Payment processing"
check_var_optional "RAZORPAY_KEY_SECRET" "Payment processing"
check_var_optional "FCM_SERVER_KEY" "Push notifications"

echo ""
echo "═══════════════════════════════════════"
echo ""

if [ $MISSING -eq 0 ]; then
    echo "✅ ALL REQUIRED VARIABLES SET!"
    echo ""
    echo "Ready to deploy! Run:"
    echo "  cd api && railway up --detach"
    echo ""
    echo "Or use the guided script:"
    echo "  ./deploy-to-railway.sh"
    echo ""
    echo "Monitor deployment at:"
    echo "  https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172"
    exit 0
else
    echo "❌ MISSING $MISSING REQUIRED VARIABLES"
    echo ""
    echo "═══════════════════════════════════════"
    echo "To fix, open Railway Dashboard:"
    echo "https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172"
    echo ""
    
    if ! echo "$VARS" | grep -q "DATABASE_URL"; then
        echo "1️⃣  Add PostgreSQL Database:"
        echo "   • Click '+ New' button"
        echo "   • Select 'Database' → 'Add PostgreSQL'"
        echo "   • Railway auto-adds DATABASE_URL to your api service"
        echo ""
    fi
    
    if ! echo "$VARS" | grep -q "REDIS_URL"; then
        echo "2️⃣  Add Redis Cache:"
        echo "   • Click '+ New' button"
        echo "   • Select 'Database' → 'Add Redis'"
        echo "   • Railway auto-adds REDIS_URL to your api service"
        echo ""
    fi
    
    if ! echo "$VARS" | grep -q "AWS_ACCESS_KEY_ID"; then
        echo "3️⃣  Add AWS S3 Credentials:"
        echo "   • Click on 'api' service"
        echo "   • Go to 'Variables' tab"
        echo "   • Click 'New Variable' and add:"
        echo "     - AWS_ACCESS_KEY_ID=your_key"
        echo "     - AWS_SECRET_ACCESS_KEY=your_secret"
        echo "     - AWS_BUCKET=map-hms-demo"
        echo "     - AWS_DEFAULT_REGION=ap-south-1"
        echo ""
    fi
    
    echo "4️⃣  After adding services, trigger deployment:"
    echo "   • Click 'Deploy' in the api service"
    echo "   • Or run: cd api && railway up --detach"
    echo ""
    echo "═══════════════════════════════════════"
    echo ""
    echo "Run this script again to verify configuration."
    echo "Full guide: RAILWAY_DEPLOYMENT_STEPS.md"
    echo ""
    exit 1
fi
