#!/bin/bash
# Railway Deployment Script
# Run this after completing 'railway login'

set -e

echo "🚀 MAP-HMS Railway Deployment Script"
echo "======================================"
echo ""

# Check if logged in
echo "Checking Railway authentication..."
if ! railway whoami > /dev/null 2>&1; then
    echo "❌ Not logged in to Railway"
    echo "Please run: railway login"
    exit 1
fi

echo "✅ Logged in to Railway"
echo ""

# Initialize project
echo "📦 Step 1: Initialize Railway Project"
echo "--------------------------------------"
echo "When prompted:"
echo "  - Create new project: Yes"
echo "  - Project name: map-hms-demo (or your preferred name)"
echo "  - Start command: Leave default"
echo ""
read -p "Press Enter to continue..."

railway init

echo ""
echo "✅ Project initialized"
echo ""

# Link to project (if needed)
echo "📦 Step 2: Verify Project Link"
railway status

echo ""

# Add PostgreSQL
echo "🗄️  Step 3: Add PostgreSQL Database"
echo "------------------------------------"
read -p "Press Enter to add PostgreSQL..."

railway add --plugin postgresql

echo "✅ PostgreSQL added"
echo ""

# Add Redis
echo "💾 Step 4: Add Redis Cache"
echo "---------------------------"
read -p "Press Enter to add Redis..."

railway add --plugin redis

echo "✅ Redis added"
echo ""

# Set environment variables
echo "⚙️  Step 5: Configure Environment Variables"
echo "--------------------------------------------"
echo "Opening Railway dashboard to set variables..."
echo ""
echo "IMPORTANT: Copy variables from .railway-env file"
echo ""
read -p "Press Enter to open Railway dashboard..."

railway open

echo ""
echo "📋 Required Variables to Set:"
echo "  1. APP_KEY (from below)"
echo "  2. AWS_* (your AWS S3 credentials)"
echo "  3. SENDGRID_API_KEY"
echo "  4. MSG91_AUTH_KEY"
echo "  5. FCM_SERVER_KEY"
echo "  6. RAZORPAY_* keys"
echo ""
echo "Generated APP_KEY:"
php artisan key:generate --show
echo ""
echo "After setting all variables in Railway dashboard..."
read -p "Press Enter to continue with deployment..."

echo ""

# Deploy
echo "🚀 Step 6: Deploy Application"
echo "------------------------------"
read -p "Press Enter to start deployment..."

railway up --detach

echo ""
echo "✅ Deployment started!"
echo ""
echo "📊 Monitoring deployment..."
railway logs --tail 50

echo ""
echo "To continue watching logs, run:"
echo "  railway logs --follow"
echo ""
echo "To check deployment status:"
echo "  railway status"
echo ""
echo "To get your public URL:"
echo "  railway domain"
echo ""

# Wait for deployment
echo "Waiting 30 seconds for deployment to stabilize..."
sleep 30

echo ""
echo "🏥 Running Health Check"
echo "-----------------------"

# Get the domain
RAILWAY_DOMAIN=$(railway domain 2>/dev/null || echo "")

if [ -n "$RAILWAY_DOMAIN" ]; then
    echo "Testing: https://$RAILWAY_DOMAIN/api/health"
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "https://$RAILWAY_DOMAIN/api/health" || echo "000")
    
    if [ "$HTTP_CODE" = "200" ]; then
        echo "✅ Health check passed!"
        echo ""
        echo "🎉 Deployment Successful!"
        echo "========================"
        echo ""
        echo "🌐 Your application is live at:"
        echo "   https://$RAILWAY_DOMAIN"
        echo ""
        echo "🎛️  Filament Admin:"
        echo "   https://$RAILWAY_DOMAIN/admin"
        echo ""
        echo "📊 Horizon Dashboard:"
        echo "   https://$RAILWAY_DOMAIN/horizon"
        echo ""
        echo "📱 Update your mobile apps with:"
        echo "   apiUrl: 'https://$RAILWAY_DOMAIN/api'"
        echo ""
    else
        echo "⚠️  Health check returned HTTP $HTTP_CODE"
        echo "Deployment may need more time or troubleshooting"
        echo ""
        echo "Check logs with: railway logs --follow"
    fi
else
    echo "⚠️  Could not retrieve domain"
    echo "Get your domain with: railway domain"
fi

echo ""
echo "📚 Next Steps:"
echo "  1. Access Filament admin panel"
echo "  2. Create first tenant via Onboarding Wizard"
echo "  3. Import test data"
echo "  4. Update mobile app API URL"
echo "  5. Test with mobile apps"
echo ""
echo "For detailed documentation, see:"
echo "  docs/deployment/RAILWAY_DEPLOYMENT.md"
echo ""

