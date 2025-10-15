#!/bin/bash
# Script to help get database URLs from Railway

echo "🔍 Getting Database Connection URLs"
echo "===================================="
echo ""

cd "$(dirname "$0")/api"

echo "📋 Please follow these steps in Railway Dashboard:"
echo ""
echo "1. Open: https://railway.com/project/17c4f024-01a4-465e-a5b4-ae84e5cc78d0"
echo ""
echo "2. Click on 'Postgres' service"
echo "3. Click 'Variables' tab"
echo "4. Find and COPY the 'DATABASE_URL' value"
echo "   (It looks like: postgresql://postgres:xxxxx@hostname:5432/railway)"
echo ""
echo "5. Then run this command to add it:"
echo '   railway variables --set "DATABASE_URL=<paste-value-here>"'
echo ""
echo "6. Click on 'Redis' service"
echo "7. Click 'Variables' tab"
echo "8. Find and COPY the 'REDIS_URL' value"
echo "   (It looks like: redis://default:xxxxx@hostname:6379)"
echo ""
echo "9. Then run this command to add it:"
echo '   railway variables --set "REDIS_URL=<paste-value-here>"'
echo ""
echo "10. Railway will auto-redeploy with the new variables"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "OR share the values with me and I'll add them via CLI!"
echo ""


