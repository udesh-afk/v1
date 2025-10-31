#!/bin/bash

# Run Maestro tests for all 8 staff roles
# This script tests each role individually

set -e

echo "╔══════════════════════════════════════════════════════════════════╗"
echo "║   Testing All 8 Staff Roles with Maestro                        ║"
echo "╚══════════════════════════════════════════════════════════════════╝"
echo ""

cd "$(dirname "$0")/.."

# Check if maestro is installed
if ! command -v maestro &> /dev/null; then
    echo "❌ Maestro not found. Installing..."
    curl -Ls "https://get.maestro.mobile.dev" | bash
    export PATH="$PATH:$HOME/.maestro/bin"
fi

echo "📱 Starting comprehensive staff role tests..."
echo ""

# Test credentials for all roles
declare -A roles=(
    ["8888888888"]="Campus Manager"
    ["8888888889"]="Rector"
    ["8888888890"]="Warden"
    ["8888888891"]="Security Guard"
    ["8888888892"]="HK Supervisor"
    ["8888888893"]="RM Supervisor"
    ["8888888894"]="Laundry Manager"
    ["8888888895"]="Sports Manager"
)

# Create reports directory
mkdir -p test-results/staff-roles

# Run tests for each role
FAILED_TESTS=0
PASSED_TESTS=0

for phone in "${!roles[@]}"; do
    role_name="${roles[$phone]}"
    role_file=$(echo "$role_name" | tr '[:upper:]' '[:lower:]' | sed 's/ /-/g')
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  Testing: $role_name ($phone)"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    if maestro test "maestro/staff-${role_file}-test.yaml" --format junit > "test-results/staff-roles/${role_file}.xml" 2>&1; then
        echo "✅ PASSED: $role_name"
        ((PASSED_TESTS++))
    else
        echo "❌ FAILED: $role_name"
        ((FAILED_TESTS++))
    fi
    echo ""
done

# Summary
echo "╔══════════════════════════════════════════════════════════════════╗"
echo "║                      Test Results Summary                         ║"
echo "╚══════════════════════════════════════════════════════════════════╝"
echo ""
echo "  Passed: $PASSED_TESTS / 8"
echo "  Failed: $FAILED_TESTS / 8"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo "🎉 All staff role tests PASSED!"
    exit 0
else
    echo "❌ Some tests FAILED. Check logs in test-results/staff-roles/"
    exit 1
fi

