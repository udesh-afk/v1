#!/bin/bash
# Railway Deployment Script for MAP-HMS
# This script guides you through deploying to Railway

set -e

echo "🚀 MAP-HMS Railway Deployment"
echo "=============================="
echo ""

# Check Railway CLI
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found"
    echo "Install with: npm install -g @railway/cli"
    exit 1
fi

echo "✅ Railway CLI found"
echo ""

# Check login
echo "Checking Railway authentication..."
if ! railway whoami > /dev/null 2>&1; then
    echo "❌ Not logged in to Railway"
    echo "Run: railway login"
    exit 1
fi

echo "✅ Logged in to Railway"
railway whoami
echo ""

# Navigate to api directory
cd "$(dirname "$0")/api"

echo "📦 Current Railway Project Status:"
railway status
echo ""

echo "⚠️  IMPORTANT: Manual Steps Required"
echo "======================================"
echo ""
echo "Before the deployment will work, you need to add database services:"
echo ""
echo "1. Open Railway Dashboard:"
echo "   https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172"
echo ""
echo "2. Add PostgreSQL Service:"
echo "   - Click '+ New' button"
echo "   - Select 'Database' → 'PostgreSQL'"
echo "   - Railway will auto-configure DATABASE_URL"
echo ""
echo "3. Add Redis Service:"
echo "   - Click '+ New' button"
echo "   - Select 'Database' → 'Redis'"
echo "   - Railway will auto-configure REDIS_URL"
echo ""
echo "4. Verify Environment Variables:"
echo "   - Click on 'api' service"
echo "   - Go to 'Variables' tab"
echo "   - Ensure these are set:"
echo "     • APP_KEY (already set ✓)"
echo "     • DATABASE_URL (auto-added by PostgreSQL)"
echo "     • REDIS_URL (auto-added by Redis)"
echo "     • AWS_ACCESS_KEY_ID (you need to add)"
echo "     • AWS_SECRET_ACCESS_KEY (you need to add)"
echo "     • AWS_BUCKET (you need to add)"
echo "     • AWS_DEFAULT_REGION (suggest: ap-south-1)"
echo ""
echo "5. Optional but Recommended:"
echo "   • SENDGRID_API_KEY (for emails)"
echo "   • MSG91_AUTH_KEY (for SMS)"
echo "   • RAZORPAY_KEY_ID (for payments)"
echo "   • RAZORPAY_KEY_SECRET (for payments)"
echo "   • FCM_SERVER_KEY (for push notifications)"
echo ""
echo "Press Enter after completing these steps in Railway Dashboard..."
read -r

echo ""
echo "🚀 Triggering Deployment..."
echo ""

# Deploy
railway up --detach

echo ""
echo "✅ Deployment initiated!"
echo ""
echo "📊 To monitor deployment:"
echo "   1. Open: https://railway.com/project/1261b56c-6770-4095-a730-7955cde07172"
echo "   2. Click on 'api' service"
echo "   3. Go to 'Deployments' tab"
echo "   4. Watch the build logs"
echo ""
echo "⏱️  Deployment typically takes 5-10 minutes"
echo ""
echo "📝 After deployment completes:"
echo "   1. Get your domain:"
echo "      railway domain"
echo ""
echo "   2. Test health endpoint:"
echo "      curl https://YOUR-DOMAIN.railway.app/api/health"
echo ""
echo "   3. Access Filament admin:"
echo "      https://YOUR-DOMAIN.railway.app/admin"
echo ""
echo "   4. Access Horizon dashboard:"
echo "      https://YOUR-DOMAIN.railway.app/horizon"
echo ""
echo "🎉 Deployment in progress!"


