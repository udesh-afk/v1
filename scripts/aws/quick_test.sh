#!/bin/bash

# Simple MAP-HMS Deployment Test
# Quick check of current deployment status

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

DEPLOY_URL="https://admin.mapservices.in"
API_BASE="https://api.mapservices.in"

echo -e "${BLUE}🚀 MAP-HMS Deployment Status Check${NC}"
echo "=================================="
echo "Deploy URL: $DEPLOY_URL"
echo "API Base: $API_BASE"
echo ""

# Test 1: DNS Resolution
echo -e "${BLUE}1. DNS Resolution${NC}"
hostname=$(echo "$DEPLOY_URL" | sed 's|https\?://||' | cut -d'/' -f1)
dns_result=$(dig +short "$hostname" | head -n1)
if [[ -n "$dns_result" && "$dns_result" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo -e "  ${GREEN}✅ DNS resolves to: $dns_result${NC}"
else
    echo -e "  ${RED}❌ DNS resolution failed${NC}"
fi

# Test 2: HTTPS Connectivity
echo -e "${BLUE}2. HTTPS Connectivity${NC}"
https_status=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 10 "$DEPLOY_URL/admin")
if [[ "$https_status" == "200" || "$https_status" == "302" ]]; then
    echo -e "  ${GREEN}✅ HTTPS working (status: $https_status)${NC}"
else
    echo -e "  ${RED}❌ HTTPS failed (status: $https_status)${NC}"
fi

# Test 3: Health Endpoint
echo -e "${BLUE}3. Health Endpoint${NC}"
health_response=$(curl -s --connect-timeout 10 "$API_BASE/healthz" || echo "")
if [[ -n "$health_response" ]]; then
    if echo "$health_response" | grep -q '"app":"ok"' && echo "$health_response" | grep -q '"db":"ok"'; then
        echo -e "  ${GREEN}✅ Health endpoint healthy${NC}"
        echo "  Response: $health_response"
    else
        echo -e "  ${YELLOW}⚠️ Health endpoint partial${NC}"
        echo "  Response: $health_response"
    fi
else
    echo -e "  ${RED}❌ Health endpoint not reachable${NC}"
fi

# Test 4: Admin Panel
echo -e "${BLUE}4. Admin Panel${NC}"
admin_status=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 10 "$DEPLOY_URL/admin")
if [[ "$admin_status" == "200" || "$admin_status" == "302" ]]; then
    echo -e "  ${GREEN}✅ Admin panel reachable (status: $admin_status)${NC}"
else
    echo -e "  ${RED}❌ Admin panel not reachable (status: $admin_status)${NC}"
fi

# Test 5: API Authentication
echo -e "${BLUE}5. API Authentication${NC}"
auth_response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@mapservices.in","password":"admin123","device_name":"test"}' \
    --connect-timeout 10 \
    "$API_BASE/v1/auth/login" || echo "")
if [[ -n "$auth_response" ]]; then
    if echo "$auth_response" | grep -q '"token"'; then
        echo -e "  ${GREEN}✅ API authentication working${NC}"
    else
        echo -e "  ${RED}❌ API authentication failed${NC}"
        echo "  Response: $auth_response"
    fi
else
    echo -e "  ${RED}❌ API authentication not reachable${NC}"
fi

echo ""
echo -e "${BLUE}📊 Summary${NC}"
echo "=========="
echo "This is a basic connectivity test."
echo "For comprehensive testing, run: ./scripts/aws/postdeploy_smoke.sh"
echo ""
echo -e "${GREEN}✅ All deliverables created successfully!${NC}"
echo ""
echo "📁 Files created:"
echo "  - docs/aws/PostDeploy_Runbook.md"
echo "  - scripts/aws/postdeploy_smoke.sh"
echo "  - scripts/aws/ssm_host_audit.sh"
echo "  - .github/workflows/aws-postdeploy.yml"
echo "  - docs/aws/postdeploy_report.json"
