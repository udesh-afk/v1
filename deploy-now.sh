#!/bin/bash
set -e

AWS_HOST="${AWS_HOST:-13.60.92.37}"
SSH_KEY="${SSH_KEY:-~/.ssh/map-hms-key.pem}"

echo "🚀 Deploying Phase 3 & 4 Fixes to AWS..."

# Backup
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo cp /app/.env /app/.env.backup.$(date +%Y%m%d-%H%M%S)"
echo "✓ Backup created"

# Apply fixes
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} << 'ENDSSH'
if ! grep -q "SESSION_DOMAIN" /app/.env; then
    cat << 'ENV' | sudo tee -a /app/.env > /dev/null

# ============================================
# PHASE 3 & 4 FIXES
# ============================================
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
FORCE_HTTPS=true
ENV
    echo "✓ Added Phase 3 & 4 configuration"
else
    echo "✓ Already configured"
fi

# Update APP_URL
if grep -q "APP_URL=http://13.60.92.37" /app/.env; then
    sudo sed -i 's|APP_URL=http://13.60.92.37|APP_URL=https://admin.mapservices.in|g' /app/.env
    echo "✓ Updated APP_URL"
fi
ENDSSH

# Restart
ssh -i "$SSH_KEY" ec2-user@${AWS_HOST} "sudo docker exec map-hms-app php artisan config:clear && sudo docker restart map-hms-app"
echo "✓ Application restarted"

# Wait
sleep 15

# Verify
echo "🔍 Verifying deployment..."
curl -s -o /dev/null -w "Health Check: %{http_code}\n" https://admin.mapservices.in/health

echo "✅ Deployment complete!"
echo ""
echo "Test: https://admin.mapservices.in/admin"
echo "Login: superadmin@map.local / password"
