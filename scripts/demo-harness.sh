#!/bin/bash

# Demo Harness Automation Script
# Generates demo tokens for all roles and runs Maestro tests
#
# Usage:
#   ./scripts/demo-harness.sh --tenant STXAV --hmac-secret YOUR_SECRET
#   ./scripts/demo-harness.sh --tenant STXAV --hmac-secret YOUR_SECRET --skip-tests
#   ./scripts/demo-harness.sh --tenant STXAV --hmac-secret YOUR_SECRET --role campus_manager

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
TENANT="STXAV"
HMAC_SECRET=""
SKIP_TESTS=false
SINGLE_ROLE=""
API_BASE=""

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --tenant)
      TENANT="$2"
      shift 2
      ;;
    --hmac-secret)
      HMAC_SECRET="$2"
      shift 2
      ;;
    --api-base)
      API_BASE="$2"
      shift 2
      ;;
    --skip-tests)
      SKIP_TESTS=true
      shift
      ;;
    --role)
      SINGLE_ROLE="$2"
      shift 2
      ;;
    *)
      echo -e "${RED}Unknown option: $1${NC}"
      exit 1
      ;;
  esac
done

# Check required arguments
if [ -z "$HMAC_SECRET" ]; then
  HMAC_SECRET="${DEMO_HMAC_SECRET}"
fi

if [ -z "$HMAC_SECRET" ]; then
  echo -e "${RED}Error: HMAC secret is required${NC}"
  echo "Usage: $0 --tenant STXAV --hmac-secret YOUR_SECRET [--skip-tests] [--role ROLE]"
  exit 1
fi

if [ -z "$API_BASE" ]; then
  API_BASE="https://${TENANT,,}.mapservices.in"
fi

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Demo Harness Automation${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "Tenant: ${GREEN}${TENANT}${NC}"
echo -e "API Base: ${GREEN}${API_BASE}${NC}"
echo ""

# Generate tokens
echo -e "${YELLOW}Generating demo tokens...${NC}"
TOKEN_OUTPUT=$(node scripts/generate-demo-tokens.js --tenant "$TENANT" --hmac-secret "$HMAC_SECRET" --api "$API_BASE" 2>&1)

if [ $? -ne 0 ]; then
  echo -e "${RED}Failed to generate tokens${NC}"
  echo "$TOKEN_OUTPUT"
  exit 1
fi

# Extract deep links from output
echo "$TOKEN_OUTPUT" | grep -E "^[a-z_]+:" | while IFS=: read -r role link; do
  role=$(echo "$role" | xargs)
  link=$(echo "$link" | xargs)
  
  if [ -n "$link" ] && [[ "$link" == maphms://* ]]; then
    echo -e "${GREEN}✓${NC} ${role}: ${link:0:80}..."
  fi
done

# Run Maestro tests if not skipped
if [ "$SKIP_TESTS" = false ]; then
  echo ""
  echo -e "${YELLOW}Running Maestro tests...${NC}"
  
  # Get deep links from the JSON output
  ROLES_JSON=$(echo "$TOKEN_OUTPUT" | grep -A 100 "JSON for Maestro:" | tail -n +2 | jq -r '.roles[] | "\(.role)|\(.deepLink)"' 2>/dev/null || echo "")
  
  if [ -z "$ROLES_JSON" ]; then
    echo -e "${YELLOW}Warning: Could not parse roles JSON. Skipping tests.${NC}"
    echo -e "${YELLOW}You can manually run tests with:${NC}"
    echo "  maestro test mobile/maestro/demo-deeplink-role.yaml --env roleLink=\"DEEP_LINK\" --env role=\"ROLE_NAME\""
  else
    echo "$ROLES_JSON" | while IFS='|' read -r role deepLink; do
      if [ -n "$SINGLE_ROLE" ] && [ "$role" != "$SINGLE_ROLE" ]; then
        continue
      fi
      
      echo ""
      echo -e "${BLUE}Testing role: ${role}${NC}"
      
      if command -v maestro &> /dev/null; then
        maestro test mobile/maestro/demo-deeplink-role.yaml \
          --env "roleLink=$deepLink" \
          --env "role=$role" \
          || echo -e "${RED}✗ Test failed for ${role}${NC}"
      else
        echo -e "${YELLOW}Maestro not found. Install it: https://maestro.mobile.dev${NC}"
        echo -e "${YELLOW}Manual test command:${NC}"
        echo "  maestro test mobile/maestro/demo-deeplink-role.yaml --env roleLink=\"$deepLink\" --env role=\"$role\""
      fi
    done
  fi
fi

echo ""
echo -e "${GREEN}Done!${NC}"

