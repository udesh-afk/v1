#!/bin/bash

# MAP-HMS AWS Connection Test Script
# Run this script to test AWS service connectivity

echo "🔍 Testing AWS Service Connections for MAP-HMS"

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

# Function to test network connectivity
test_connectivity() {
    local host=$1
    local port=$2
    local service=$3
    
    if timeout 10 bash -c "</dev/tcp/$host/$port" 2>/dev/null; then
        print_status "$service connection successful ($host:$port)"
        return 0
    else
        print_error "$service connection failed ($host:$port)"
        return 1
    fi
}

# Function to test HTTP endpoint
test_http() {
    local url=$1
    local service=$2
    
    if curl -f -s --connect-timeout 10 "$url" > /dev/null 2>&1; then
        print_status "$service HTTP endpoint accessible"
        return 0
    else
        print_error "$service HTTP endpoint not accessible"
        return 1
    fi
}

echo ""
print_info "Testing AWS service connectivity..."

# Test RDS Aurora PostgreSQL
echo ""
print_info "=== RDS AURORA POSTGRESQL TEST ==="
test_connectivity "map-hms-db.cluster-c9iwqm6g8hmt.eu-north-1.rds.amazonaws.com" "5432" "RDS Aurora PostgreSQL (Primary)"
test_connectivity "map-hms-db.cluster-ro-c9iwqm6g8hmt.eu-north-1.rds.amazonaws.com" "5432" "RDS Aurora PostgreSQL (Read Replica)"

# Test ElastiCache Redis
echo ""
print_info "=== ELASTICACHE REDIS TEST ==="
test_connectivity "clustercfg.map-hms-redis.53gilo.eun1.cache.amazonaws.com" "6379" "ElastiCache Redis"

# Test S3 Bucket
echo ""
print_info "=== S3 BUCKET TEST ==="
test_http "https://map-hms-files-nagraj.s3.eu-north-1.amazonaws.com" "S3 Bucket"

# Test EC2 Instance
echo ""
print_info "=== EC2 INSTANCE TEST ==="
test_connectivity "13.60.92.37" "80" "EC2 Instance (HTTP)"
test_connectivity "13.60.92.37" "443" "EC2 Instance (HTTPS)"

# Test AWS CLI (if available)
echo ""
print_info "=== AWS CLI TEST ==="

if command -v aws &> /dev/null; then
    print_status "AWS CLI is installed"
    
    # Test AWS credentials
    if aws sts get-caller-identity &> /dev/null; then
        print_status "AWS credentials are valid"
        echo "Account: $(aws sts get-caller-identity --query Account --output text)"
        echo "User: $(aws sts get-caller-identity --query Arn --output text)"
    else
        print_error "AWS credentials are not valid or not configured"
        echo "Run: aws configure"
    fi
    
    # Test S3 bucket access
    if aws s3 ls s3://map-hms-files &> /dev/null; then
        print_status "S3 bucket access successful"
    else
        print_error "S3 bucket access failed"
        echo "Check IAM permissions for S3 bucket: map-hms-files"
    fi
    
    # Test RDS access
    if aws rds describe-db-clusters --db-cluster-identifier map-hms-db &> /dev/null; then
        print_status "RDS cluster access successful"
    else
        print_error "RDS cluster access failed"
        echo "Check IAM permissions for RDS cluster: map-hms-db"
    fi
    
else
    print_warning "AWS CLI is not installed"
    echo "Install with: pip install awscli"
fi

# Test PostgreSQL client (if available)
echo ""
print_info "=== POSTGRESQL CLIENT TEST ==="

if command -v psql &> /dev/null; then
    print_status "PostgreSQL client is installed"
    
    # Test connection (without password for security)
    if timeout 10 psql -h map-hms-db.cluster-c9iwqm6g8hmt.eu-north-1.rds.amazonaws.com -p 5432 -U map-hms-user -d map-hms-db -c "SELECT 1;" &> /dev/null; then
        print_status "PostgreSQL connection successful"
    else
        print_warning "PostgreSQL connection test requires password"
        echo "Test manually with: psql -h map-hms-db.cluster-c9iwqm6g8hmt.eu-north-1.rds.amazonaws.com -p 5432 -U map-hms-user -d map-hms-db"
    fi
else
    print_warning "PostgreSQL client is not installed"
    echo "Install with: brew install postgresql (macOS) or apt-get install postgresql-client (Ubuntu)"
fi

# Test Redis client (if available)
echo ""
print_info "=== REDIS CLIENT TEST ==="

if command -v redis-cli &> /dev/null; then
    print_status "Redis client is installed"
    
    # Test connection
    if timeout 10 redis-cli -h clustercfg.map-hms-redis.53gilo.eun1.cache.amazonaws.com -p 6379 ping &> /dev/null; then
        print_status "Redis connection successful"
    else
        print_error "Redis connection failed"
        echo "Check ElastiCache security groups and network access"
    fi
else
    print_warning "Redis client is not installed"
    echo "Install with: brew install redis (macOS) or apt-get install redis-tools (Ubuntu)"
fi

# Network latency test
echo ""
print_info "=== NETWORK LATENCY TEST ==="

# Test latency to AWS region
print_info "Testing latency to eu-north-1 region..."
ping -c 3 map-hms-db.cluster-c9iwqm6g8hmt.eu-north-1.rds.amazonaws.com | tail -1

# Summary
echo ""
print_info "=== CONNECTION TEST SUMMARY ==="

echo ""
print_info "Next steps:"
echo "1. Upload deployment files to EC2 instance"
echo "2. Run deployment script: ./deploy-aws.sh"
echo "3. Configure environment variables"
echo "4. Run health check: ./aws-health-check.sh"

echo ""
print_info "If connections fail:"
echo "1. Check AWS security groups"
echo "2. Verify VPC configuration"
echo "3. Ensure services are in the same region"
echo "4. Check IAM permissions"

echo ""
print_status "Connection test completed!"



