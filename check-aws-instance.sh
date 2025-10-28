#!/bin/bash

# MAP-HMS AWS Instance Status Checker
# This script checks your AWS EC2 instance status

echo "🔍 MAP-HMS AWS Instance Status Checker"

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
REGION="eu-north-1"

echo ""
print_info "Checking AWS EC2 instance status..."

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    print_error "AWS CLI is not installed"
    echo ""
    print_info "Install AWS CLI:"
    echo "  macOS: brew install awscli"
    echo "  Linux: pip install awscli"
    echo "  Windows: Download from AWS website"
    echo ""
    print_info "Configure AWS CLI:"
    echo "  aws configure"
    echo "  Enter your AWS Access Key ID, Secret Access Key, and region (eu-north-1)"
    exit 1
fi

# Check AWS credentials
print_info "Checking AWS credentials..."
if aws sts get-caller-identity &> /dev/null; then
    ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
    USER=$(aws sts get-caller-identity --query Arn --output text)
    print_status "AWS credentials are valid"
    echo "  Account: $ACCOUNT"
    echo "  User: $USER"
else
    print_error "AWS credentials are not valid"
    echo "Run: aws configure"
    exit 1
fi

# Check instance status
print_info "Checking EC2 instance status..."
INSTANCE_INFO=$(aws ec2 describe-instances \
  --region "$REGION" \
  --filters "Name=ip-address,Values=$EC2_HOST" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,PublicIpAddress,PrivateIpAddress,InstanceType,LaunchTime]' \
  --output text 2>/dev/null)

if [ -z "$INSTANCE_INFO" ]; then
    print_error "No instance found with IP: $EC2_HOST"
    echo ""
    print_info "Possible reasons:"
    echo "  - Instance is terminated"
    echo "  - IP address has changed"
    echo "  - Wrong region (checking eu-north-1)"
    echo "  - Instance is in a different account"
    echo ""
    print_info "Try checking all instances:"
    echo "aws ec2 describe-instances --region $REGION --query 'Reservations[*].Instances[*].[InstanceId,State.Name,PublicIpAddress,Tags[?Key==\`Name\`].Value|[0]]' --output table"
    exit 1
fi

# Parse instance information
INSTANCE_ID=$(echo "$INSTANCE_INFO" | awk '{print $1}')
STATE=$(echo "$INSTANCE_INFO" | awk '{print $2}')
PUBLIC_IP=$(echo "$INSTANCE_INFO" | awk '{print $3}')
PRIVATE_IP=$(echo "$INSTANCE_INFO" | awk '{print $4}')
INSTANCE_TYPE=$(echo "$INSTANCE_INFO" | awk '{print $5}')
LAUNCH_TIME=$(echo "$INSTANCE_INFO" | awk '{print $6}')

echo ""
print_info "Instance Details:"
echo "  Instance ID: $INSTANCE_ID"
echo "  State: $STATE"
echo "  Public IP: $PUBLIC_IP"
echo "  Private IP: $PRIVATE_IP"
echo "  Instance Type: $INSTANCE_TYPE"
echo "  Launch Time: $LAUNCH_TIME"

# Check instance state
if [ "$STATE" = "running" ]; then
    print_status "Instance is running"
elif [ "$STATE" = "stopped" ]; then
    print_error "Instance is stopped"
    echo ""
    print_info "Start the instance:"
    echo "aws ec2 start-instances --region $REGION --instance-ids $INSTANCE_ID"
    echo ""
    print_info "Wait for instance to start, then try connecting again"
elif [ "$STATE" = "stopping" ]; then
    print_warning "Instance is stopping"
elif [ "$STATE" = "pending" ]; then
    print_warning "Instance is starting"
elif [ "$STATE" = "terminated" ]; then
    print_error "Instance is terminated"
    echo "You need to launch a new instance"
else
    print_warning "Instance state: $STATE"
fi

# Check security groups
print_info "Checking security groups..."
SECURITY_GROUPS=$(aws ec2 describe-instances \
  --region "$REGION" \
  --instance-ids "$INSTANCE_ID" \
  --query 'Reservations[*].Instances[*].SecurityGroups[*].[GroupId,GroupName]' \
  --output text 2>/dev/null)

if [ -n "$SECURITY_GROUPS" ]; then
    echo ""
    print_info "Security Groups:"
    echo "$SECURITY_GROUPS" | while read -r group_id group_name; do
        echo "  Group ID: $group_id"
        echo "  Group Name: $group_name"
        
        # Check security group rules
        print_info "Checking security group rules for $group_name..."
        RULES=$(aws ec2 describe-security-groups \
          --region "$REGION" \
          --group-ids "$group_id" \
          --query 'SecurityGroups[*].IpPermissions[*].[IpProtocol,FromPort,ToPort,IpRanges[*].CidrIp]' \
          --output text 2>/dev/null)
        
        SSH_RULE=$(echo "$RULES" | grep "tcp.*22.*22")
        HTTP_RULE=$(echo "$RULES" | grep "tcp.*80.*80")
        HTTPS_RULE=$(echo "$RULES" | grep "tcp.*443.*443")
        
        if [ -n "$SSH_RULE" ]; then
            print_status "SSH rule (port 22) exists"
        else
            print_error "SSH rule (port 22) missing"
            echo "  Add SSH rule: Type=SSH, Port=22, Source=0.0.0.0/0"
        fi
        
        if [ -n "$HTTP_RULE" ]; then
            print_status "HTTP rule (port 80) exists"
        else
            print_warning "HTTP rule (port 80) missing"
            echo "  Add HTTP rule: Type=HTTP, Port=80, Source=0.0.0.0/0"
        fi
        
        if [ -n "$HTTPS_RULE" ]; then
            print_status "HTTPS rule (port 443) exists"
        else
            print_warning "HTTPS rule (port 443) missing"
            echo "  Add HTTPS rule: Type=HTTPS, Port=443, Source=0.0.0.0/0"
        fi
        
        echo ""
    done
else
    print_error "No security groups found"
fi

# Check VPC and subnet
print_info "Checking VPC and subnet configuration..."
VPC_INFO=$(aws ec2 describe-instances \
  --region "$REGION" \
  --instance-ids "$INSTANCE_ID" \
  --query 'Reservations[*].Instances[*].[VpcId,SubnetId,PublicIpAddress]' \
  --output text 2>/dev/null)

VPC_ID=$(echo "$VPC_INFO" | awk '{print $1}')
SUBNET_ID=$(echo "$VPC_INFO" | awk '{print $2}')

echo ""
print_info "Network Configuration:"
echo "  VPC ID: $VPC_ID"
echo "  Subnet ID: $SUBNET_ID"

# Check if subnet is public
SUBNET_INFO=$(aws ec2 describe-subnets \
  --region "$REGION" \
  --subnet-ids "$SUBNET_ID" \
  --query 'Subnets[*].[MapPublicIpOnLaunch,AvailabilityZone]' \
  --output text 2>/dev/null)

MAP_PUBLIC_IP=$(echo "$SUBNET_INFO" | awk '{print $1}')
AZ=$(echo "$SUBNET_INFO" | awk '{print $2}')

echo "  Availability Zone: $AZ"
if [ "$MAP_PUBLIC_IP" = "True" ]; then
    print_status "Subnet allows public IP assignment"
else
    print_warning "Subnet does not allow public IP assignment"
    echo "  This might prevent external access"
fi

# Summary and recommendations
echo ""
print_info "=== SUMMARY & RECOMMENDATIONS ==="

if [ "$STATE" = "running" ]; then
    print_status "Instance is running and should be accessible"
    echo ""
    print_info "Try connecting:"
    echo "ssh -i map-hms-key.pem ec2-user@$EC2_HOST"
    echo ""
    print_info "If SSH still fails:"
    echo "1. Check security group rules (SSH port 22)"
    echo "2. Verify subnet allows public IP"
    echo "3. Check instance system logs for errors"
    echo "4. Try different SSH usernames (ubuntu, admin, root)"
else
    print_error "Instance is not running"
    echo ""
    print_info "Start the instance first:"
    echo "aws ec2 start-instances --region $REGION --instance-ids $INSTANCE_ID"
fi

echo ""
print_info "Next steps:"
echo "1. Fix any issues identified above"
echo "2. Test SSH connection: ./troubleshoot-ssh.sh"
echo "3. Upload files: ./upload-to-aws.sh"
echo "4. Deploy application: ./deploy-aws.sh"

echo ""
print_status "Instance status check completed!"



