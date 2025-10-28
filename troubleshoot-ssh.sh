#!/bin/bash

# MAP-HMS AWS SSH Connection Troubleshooting Script
# This script helps diagnose and fix SSH connection issues

echo "🔧 MAP-HMS AWS SSH Connection Troubleshooting"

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
PEM_FILE="map-hms-key.pem"
REGION="eu-north-1"

echo ""
print_info "Diagnosing SSH connection issues..."

# Check if PEM file exists and has correct permissions
if [ -f "$PEM_FILE" ]; then
    print_status "PEM file found: $PEM_FILE"
    
    # Check permissions
    PERMS=$(stat -c "%a" "$PEM_FILE" 2>/dev/null || stat -f "%A" "$PEM_FILE" 2>/dev/null)
    if [ "$PERMS" = "400" ] || [ "$PERMS" = "600" ]; then
        print_status "PEM file permissions are correct: $PERMS"
    else
        print_warning "PEM file permissions are incorrect: $PERMS"
        print_info "Fixing permissions..."
        chmod 400 "$PEM_FILE"
        print_status "Permissions fixed to 400"
    fi
else
    print_error "PEM file not found: $PEM_FILE"
    exit 1
fi

# Test basic connectivity
print_info "Testing basic connectivity to EC2 instance..."
if ping -c 3 -W 5 "$EC2_HOST" > /dev/null 2>&1; then
    print_status "EC2 instance is reachable via ping"
else
    print_error "EC2 instance is not reachable via ping"
    print_info "This could mean:"
    echo "  - Instance is stopped/terminated"
    echo "  - Security group blocks ICMP"
    echo "  - Instance is in a private subnet"
fi

# Test SSH port connectivity
print_info "Testing SSH port (22) connectivity..."
if timeout 10 bash -c "</dev/tcp/$EC2_HOST/22" 2>/dev/null; then
    print_status "SSH port 22 is open and accessible"
else
    print_error "SSH port 22 is not accessible"
    print_info "This could mean:"
    echo "  - Security group doesn't allow SSH (port 22)"
    echo "  - Instance is stopped"
    echo "  - SSH service is not running"
fi

# Test HTTP port connectivity
print_info "Testing HTTP port (80) connectivity..."
if timeout 10 bash -c "</dev/tcp/$EC2_HOST/80" 2>/dev/null; then
    print_status "HTTP port 80 is open and accessible"
else
    print_warning "HTTP port 80 is not accessible"
fi

# Try different SSH usernames
print_info "Testing different SSH usernames..."

USERS=("ec2-user" "ubuntu" "admin" "root" "centos")

for user in "${USERS[@]}"; do
    print_info "Testing SSH connection as user: $user"
    if timeout 10 ssh -i "$PEM_FILE" -o ConnectTimeout=5 -o StrictHostKeyChecking=no -o BatchMode=yes "$user@$EC2_HOST" "echo 'SSH connection successful!'" 2>/dev/null; then
        print_status "SSH connection successful as user: $user"
        echo ""
        print_info "🎉 SUCCESS! You can connect using:"
        echo "ssh -i $PEM_FILE $user@$EC2_HOST"
        echo ""
        print_info "Next steps:"
        echo "1. Connect to the instance:"
        echo "   ssh -i $PEM_FILE $user@$EC2_HOST"
        echo ""
        echo "2. Upload deployment files:"
        echo "   ./upload-to-aws.sh"
        echo ""
        echo "3. Run deployment:"
        echo "   ./deploy-aws.sh"
        exit 0
    else
        print_warning "SSH connection failed as user: $user"
    fi
done

# If all SSH attempts failed, provide troubleshooting steps
print_error "All SSH connection attempts failed!"
echo ""
print_info "Troubleshooting steps:"
echo ""
echo "1. Check EC2 Instance Status:"
echo "   - Go to AWS Console → EC2 → Instances"
echo "   - Verify instance 'i-xxxxx' is running"
echo "   - Check instance state and status checks"
echo ""
echo "2. Check Security Groups:"
echo "   - Go to EC2 → Security Groups"
echo "   - Find the security group attached to your instance"
echo "   - Verify inbound rule for SSH (port 22) from 0.0.0.0/0"
echo ""
echo "3. Check Instance Details:"
echo "   - Verify the instance is in eu-north-1 region"
echo "   - Check if instance has a public IP"
echo "   - Verify the instance is in a public subnet"
echo ""
echo "4. Alternative Connection Methods:"
echo "   - Use AWS Systems Manager Session Manager"
echo "   - Use EC2 Instance Connect (if enabled)"
echo "   - Use AWS Console → EC2 → Connect"
echo ""
echo "5. Check Instance Logs:"
echo "   - Go to EC2 → Instances → Select instance → Actions → Monitor and troubleshoot → Get system log"
echo "   - Look for any boot errors or SSH service issues"

echo ""
print_info "AWS CLI Commands to check instance status:"
echo "aws ec2 describe-instances --region eu-north-1 --filters 'Name=ip-address,Values=13.60.92.37'"
echo "aws ec2 describe-security-groups --region eu-north-1 --group-ids sg-xxxxx"

echo ""
print_info "Manual connection test:"
echo "ssh -i $PEM_FILE -v ec2-user@$EC2_HOST"
echo "(Use -v flag for verbose output to see detailed error messages)"

echo ""
print_warning "If the instance is stopped, start it first:"
echo "aws ec2 start-instances --region eu-north-1 --instance-ids i-xxxxx"



