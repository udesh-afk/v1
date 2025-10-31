#!/bin/bash

# MAP-HMS SSH Connection Test Script
# This script tests SSH access with different usernames and provides detailed diagnostics

echo "🔐 MAP-HMS SSH Connection Test"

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

echo ""
print_info "Testing SSH access to EC2 instance..."

# Check PEM file
if [ -f "$PEM_FILE" ]; then
    PERMS=$(stat -c "%a" "$PEM_FILE" 2>/dev/null || stat -f "%A" "$PEM_FILE" 2>/dev/null)
    print_status "PEM file found: $PEM_FILE (permissions: $PERMS)"
    
    if [ "$PERMS" != "400" ] && [ "$PERMS" != "600" ]; then
        print_warning "PEM file permissions should be 400 or 600"
        print_info "Fixing permissions..."
        chmod 400 "$PEM_FILE"
        print_status "Permissions fixed to 400"
    fi
else
    print_error "PEM file not found: $PEM_FILE"
    exit 1
fi

# Test basic connectivity
print_info "Testing basic connectivity..."
if ping -c 3 -W 5 "$EC2_HOST" > /dev/null 2>&1; then
    print_status "Instance is reachable via ping"
else
    print_error "Instance is not reachable via ping"
    print_info "This usually means:"
    echo "  - Instance is stopped/terminated"
    echo "  - Security group blocks ICMP"
    echo "  - Instance is in a private subnet"
fi

# Test SSH port
print_info "Testing SSH port (22)..."
if nc -z -w5 "$EC2_HOST" 22 2>/dev/null; then
    print_status "SSH port 22 is open"
else
    print_error "SSH port 22 is not accessible"
    print_info "This usually means:"
    echo "  - Security group doesn't allow SSH (port 22)"
    echo "  - Instance is stopped"
    echo "  - SSH service is not running"
fi

# Test HTTP port
print_info "Testing HTTP port (80)..."
if nc -z -w5 "$EC2_HOST" 80 2>/dev/null; then
    print_status "HTTP port 80 is open"
else
    print_warning "HTTP port 80 is not accessible"
fi

# Test HTTPS port
print_info "Testing HTTPS port (443)..."
if nc -z -w5 "$EC2_HOST" 443 2>/dev/null; then
    print_status "HTTPS port 443 is open"
else
    print_warning "HTTPS port 443 is not accessible"
fi

# Test different SSH usernames
echo ""
print_info "Testing different SSH usernames..."

USERS=("ec2-user" "ubuntu" "admin" "root" "centos" "fedora")

for user in "${USERS[@]}"; do
    print_info "Testing SSH connection as user: $user"
    
    # Test with connection timeout
    if ssh -i "$PEM_FILE" -o ConnectTimeout=5 -o StrictHostKeyChecking=no -o BatchMode=yes "$user@$EC2_HOST" "echo 'SSH connection successful!'" 2>/dev/null; then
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

# If all SSH attempts failed, provide troubleshooting
print_error "All SSH connection attempts failed!"
echo ""
print_info "=== SSH TROUBLESHOOTING GUIDE ==="

echo ""
print_info "1. Check EC2 Instance Status:"
echo "   - Go to AWS Console → EC2 → Instances"
echo "   - Find instance with IP: $EC2_HOST"
echo "   - Check instance state (should be 'running')"
echo "   - Check status checks (should be '2/2 checks passed')"

echo ""
print_info "2. Check Security Groups:"
echo "   - Go to EC2 → Security Groups"
echo "   - Find the security group attached to your instance"
echo "   - Check Inbound Rules:"
echo "     - Type: SSH, Port: 22, Source: 0.0.0.0/0"
echo "     - Type: HTTP, Port: 80, Source: 0.0.0.0/0"
echo "     - Type: HTTPS, Port: 443, Source: 0.0.0.0/0"

echo ""
print_info "3. Check Instance Details:"
echo "   - Verify instance has a public IP address"
echo "   - Check if instance is in a public subnet"
echo "   - Verify the instance is in eu-north-1 region"

echo ""
print_info "4. Alternative Connection Methods:"
echo "   - AWS Console → EC2 → Connect → EC2 Instance Connect"
echo "   - AWS Systems Manager → Session Manager"
echo "   - AWS Console → EC2 → Connect → Session Manager"

echo ""
print_info "5. Check Instance Logs:"
echo "   - Go to EC2 → Instances → Select instance"
echo "   - Actions → Monitor and troubleshoot → Get system log"
echo "   - Look for SSH service errors or boot issues"

echo ""
print_info "6. Manual SSH Test with Verbose Output:"
echo "   ssh -i $PEM_FILE -v ec2-user@$EC2_HOST"
echo "   (Use -v flag to see detailed connection process)"

echo ""
print_info "7. If Instance is Stopped:"
echo "   - Select instance in AWS Console"
echo "   - Actions → Instance State → Start"
echo "   - Wait 2-3 minutes for instance to start"

echo ""
print_info "8. If Security Group is Missing SSH Rule:"
echo "   - Go to Security Groups"
echo "   - Select the security group"
echo "   - Edit Inbound Rules"
echo "   - Add Rule: Type=SSH, Port=22, Source=0.0.0.0/0"
echo "   - Save Rules"

echo ""
print_warning "Common Issues:"
echo "  - Instance is stopped (most common)"
echo "  - Security group blocks SSH port 22"
echo "  - Instance is in private subnet without public IP"
echo "  - Wrong SSH username for the AMI"
echo "  - SSH service not running on instance"

echo ""
print_info "Quick Fix Commands (if you can access AWS Console):"
echo "  # Start instance if stopped"
echo "  aws ec2 start-instances --region eu-north-1 --instance-ids i-xxxxx"
echo ""
echo "  # Add SSH rule to security group"
echo "  aws ec2 authorize-security-group-ingress --group-id sg-xxxxx --protocol tcp --port 22 --cidr 0.0.0.0/0"

echo ""
print_status "SSH connection test completed!"



