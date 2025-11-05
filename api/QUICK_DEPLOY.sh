#!/bin/bash

# Quick Deploy - RLS Fixes to AWS
# This is a simplified version that runs the deployment script

set -e

echo "🚀 Starting AWS Deployment..."
echo ""
echo "⚠️  This script requires SSH access to AWS EC2 (13.60.92.37)"
echo "⚠️  Make sure your SSH key is configured"
echo ""
read -p "Press Enter to continue or Ctrl+C to cancel..."

cd "$(dirname "$0")"

# Run the deployment script
./deploy-aws-rls-fixes.sh

