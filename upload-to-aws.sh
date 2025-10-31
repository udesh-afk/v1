#!/bin/bash

# MAP-HMS AWS File Upload Script
# This script helps upload deployment files to your EC2 instance

echo "📤 MAP-HMS AWS File Upload Script"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[⚠]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_info() {
    echo -e "${BLUE}[ℹ]${NC} $1"
}

# Configuration
EC2_HOST="13.60.92.37"
EC2_USER="ec2-user"
PEM_FILE="map-hms-key.pem"
REMOTE_DIR="/home/ec2-user/map-hms-deployment"

echo ""
print_info "Uploading MAP-HMS deployment files to AWS EC2..."

# Check if PEM file exists
if [ ! -f "$PEM_FILE" ]; then
    print_error "PEM file not found: $PEM_FILE"
    exit 1
fi

# Set correct permissions for PEM file
chmod 400 "$PEM_FILE"
print_status "PEM file permissions set correctly"

# Test SSH connection first
print_info "Testing SSH connection..."
if ssh -i "$PEM_FILE" -o ConnectTimeout=10 -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" "echo 'SSH connection successful!'" 2>/dev/null; then
    print_status "SSH connection successful"
else
    print_error "SSH connection failed. Possible issues:"
    echo "1. EC2 instance is not running"
    echo "2. Security groups are blocking SSH (port 22)"
    echo "3. Wrong username (try: ubuntu, admin, or root)"
    echo "4. Instance is in a different region"
    echo ""
    echo "Please check:"
    echo "- EC2 instance status in AWS Console"
    echo "- Security group inbound rules (port 22)"
    echo "- Instance username (Amazon Linux 2023 uses 'ec2-user')"
    echo ""
    read -p "Do you want to continue anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Create remote directory
print_info "Creating remote directory..."
ssh -i "$PEM_FILE" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" "mkdir -p $REMOTE_DIR"

# Upload deployment files
print_info "Uploading deployment files..."

# Upload main deployment script
if scp -i "$PEM_FILE" -o StrictHostKeyChecking=no deploy-aws.sh "$EC2_USER@$EC2_HOST:$REMOTE_DIR/"; then
    print_status "deploy-aws.sh uploaded"
else
    print_error "Failed to upload deploy-aws.sh"
fi

# Upload health check script
if scp -i "$PEM_FILE" -o StrictHostKeyChecking=no aws-health-check.sh "$EC2_USER@$EC2_HOST:$REMOTE_DIR/"; then
    print_status "aws-health-check.sh uploaded"
else
    print_error "Failed to upload aws-health-check.sh"
fi

# Upload environment configuration
if scp -i "$PEM_FILE" -o StrictHostKeyChecking=no aws-env-config.txt "$EC2_USER@$EC2_HOST:$REMOTE_DIR/"; then
    print_status "aws-env-config.txt uploaded"
else
    print_error "Failed to upload aws-env-config.txt"
fi

# Upload deployment guide
if scp -i "$PEM_FILE" -o StrictHostKeyChecking=no AWS_DEPLOYMENT_GUIDE.md "$EC2_USER@$EC2_HOST:$REMOTE_DIR/"; then
    print_status "AWS_DEPLOYMENT_GUIDE.md uploaded"
else
    print_error "Failed to upload AWS_DEPLOYMENT_GUIDE.md"
fi

# Upload the entire API directory
print_info "Uploading API source code..."
if scp -i "$PEM_FILE" -o StrictHostKeyChecking=no -r api/ "$EC2_USER@$EC2_HOST:$REMOTE_DIR/"; then
    print_status "API source code uploaded"
else
    print_error "Failed to upload API source code"
fi

# Make scripts executable on remote server
print_info "Setting script permissions on remote server..."
ssh -i "$PEM_FILE" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" "chmod +x $REMOTE_DIR/*.sh"

print_status "File upload completed!"

echo ""
print_info "Next steps:"
echo "1. SSH into your EC2 instance:"
echo "   ssh -i $PEM_FILE $EC2_USER@$EC2_HOST"
echo ""
echo "2. Navigate to deployment directory:"
echo "   cd $REMOTE_DIR"
echo ""
echo "3. Run the deployment script:"
echo "   ./deploy-aws.sh"
echo ""
echo "4. Configure environment variables:"
echo "   cp aws-env-config.txt api/.env"
echo ""
echo "5. Run health check:"
echo "   ./aws-health-check.sh"

echo ""
print_status "Upload process completed!"



