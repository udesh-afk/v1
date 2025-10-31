#!/bin/bash

# MAP-HMS AWS Health Check & Troubleshooting Script
# Run this script to diagnose issues on your EC2 instance

echo "🔍 MAP-HMS AWS Health Check & Troubleshooting"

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

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to test HTTP endpoint
test_endpoint() {
    local url=$1
    local description=$2
    
    if curl -f -s "$url" > /dev/null 2>&1; then
        print_status "$description is accessible"
        return 0
    else
        print_error "$description is not accessible"
        return 1
    fi
}

echo ""
print_info "Starting comprehensive health check..."

# 1. System Information
echo ""
print_info "=== SYSTEM INFORMATION ==="
echo "OS: $(cat /etc/os-release | grep PRETTY_NAME | cut -d'"' -f2)"
echo "Kernel: $(uname -r)"
echo "Uptime: $(uptime)"
echo "Memory: $(free -h | grep Mem | awk '{print $3 "/" $2}')"
echo "Disk: $(df -h / | tail -1 | awk '{print $3 "/" $2 " (" $5 " used)"}')"

# 2. Check required software
echo ""
print_info "=== SOFTWARE CHECK ==="

if command_exists php; then
    print_status "PHP $(php -v | head -1 | cut -d' ' -f2) is installed"
else
    print_error "PHP is not installed"
fi

if command_exists composer; then
    print_status "Composer $(composer --version | cut -d' ' -f3) is installed"
else
    print_error "Composer is not installed"
fi

if command_exists node; then
    print_status "Node.js $(node -v) is installed"
else
    print_error "Node.js is not installed"
fi

if command_exists npm; then
    print_status "npm $(npm -v) is installed"
else
    print_error "npm is not installed"
fi

# 3. Check web server
echo ""
print_info "=== WEB SERVER CHECK ==="

if systemctl is-active --quiet httpd; then
    print_status "Apache HTTPD is running"
elif systemctl is-active --quiet nginx; then
    print_status "Nginx is running"
else
    print_error "No web server is running"
fi

if systemctl is-active --quiet php-fpm; then
    print_status "PHP-FPM is running"
else
    print_error "PHP-FPM is not running"
fi

# 4. Check ports
echo ""
print_info "=== PORT CHECK ==="

if netstat -tlnp | grep -q ":80 "; then
    print_status "Port 80 is open"
else
    print_error "Port 80 is not open"
fi

if netstat -tlnp | grep -q ":443 "; then
    print_status "Port 443 is open"
else
    print_warning "Port 443 is not open (HTTPS not configured)"
fi

# 5. Check project directory
echo ""
print_info "=== PROJECT CHECK ==="

PROJECT_DIRS=("/var/www/html" "/home/ec2-user/map-hms" "/opt/map-hms")
PROJECT_DIR=""

for dir in "${PROJECT_DIRS[@]}"; do
    if [ -d "$dir" ] && [ -f "$dir/artisan" ]; then
        PROJECT_DIR="$dir"
        print_status "Project found at: $PROJECT_DIR"
        break
    fi
done

if [ -z "$PROJECT_DIR" ]; then
    print_error "Laravel project not found in common directories"
    echo "Please specify the correct project path"
    exit 1
fi

cd "$PROJECT_DIR"

# 6. Check Laravel configuration
echo ""
print_info "=== LARAVEL CONFIGURATION ==="

if [ -f ".env" ]; then
    print_status ".env file exists"
    
    # Check critical environment variables
    if grep -q "APP_KEY=" .env && ! grep -q "APP_KEY=$" .env; then
        print_status "APP_KEY is set"
    else
        print_error "APP_KEY is not set"
    fi
    
    if grep -q "DB_HOST=" .env; then
        print_status "Database host is configured"
    else
        print_error "Database host is not configured"
    fi
    
    if grep -q "REDIS_HOST=" .env; then
        print_status "Redis host is configured"
    else
        print_error "Redis host is not configured"
    fi
    
    if grep -q "AWS_ACCESS_KEY_ID=" .env; then
        print_status "AWS credentials are configured"
    else
        print_error "AWS credentials are not configured"
    fi
else
    print_error ".env file does not exist"
fi

# 7. Test database connection
echo ""
print_info "=== DATABASE CONNECTION TEST ==="

if php artisan tinker --execute="DB::connection()->getPdo(); echo 'Database connection successful!';" 2>/dev/null; then
    print_status "Database connection successful"
else
    print_error "Database connection failed"
    echo "Check your database credentials and network connectivity"
fi

# 8. Test Redis connection
echo ""
print_info "=== REDIS CONNECTION TEST ==="

if php artisan tinker --execute="Redis::ping(); echo 'Redis connection successful!';" 2>/dev/null; then
    print_status "Redis connection successful"
else
    print_error "Redis connection failed"
    echo "Check your Redis configuration and network connectivity"
fi

# 9. Test S3 connection
echo ""
print_info "=== S3 CONNECTION TEST ==="

if php artisan tinker --execute="Storage::disk('s3')->put('health-check.txt', 'AWS health check'); echo 'S3 connection successful!';" 2>/dev/null; then
    print_status "S3 connection successful"
    # Clean up test file
    php artisan tinker --execute="Storage::disk('s3')->delete('health-check.txt');" 2>/dev/null
else
    print_error "S3 connection failed"
    echo "Check your AWS credentials and S3 bucket configuration"
fi

# 10. Check file permissions
echo ""
print_info "=== FILE PERMISSIONS CHECK ==="

if [ -w "storage/" ]; then
    print_status "Storage directory is writable"
else
    print_error "Storage directory is not writable"
    echo "Run: sudo chown -R apache:apache storage/ && sudo chmod -R 775 storage/"
fi

if [ -w "bootstrap/cache/" ]; then
    print_status "Bootstrap cache directory is writable"
else
    print_error "Bootstrap cache directory is not writable"
    echo "Run: sudo chown -R apache:apache bootstrap/cache/ && sudo chmod -R 775 bootstrap/cache/"
fi

# 11. Check logs
echo ""
print_info "=== LOG CHECK ==="

if [ -f "storage/logs/laravel.log" ]; then
    print_status "Laravel log file exists"
    
    # Check for recent errors
    ERROR_COUNT=$(tail -100 storage/logs/laravel.log | grep -c "ERROR\|CRITICAL\|EMERGENCY" || echo "0")
    if [ "$ERROR_COUNT" -gt 0 ]; then
        print_warning "Found $ERROR_COUNT recent errors in logs"
        echo "Recent errors:"
        tail -100 storage/logs/laravel.log | grep "ERROR\|CRITICAL\|EMERGENCY" | tail -5
    else
        print_status "No recent errors found in logs"
    fi
else
    print_warning "Laravel log file does not exist"
fi

# 12. Test application endpoints
echo ""
print_info "=== APPLICATION ENDPOINT TEST ==="

test_endpoint "http://13.60.92.37/healthz" "Health endpoint"
test_endpoint "http://13.60.92.37/admin" "Admin panel"
test_endpoint "http://13.60.92.37/api/health" "API health endpoint"

# 13. Check queue status
echo ""
print_info "=== QUEUE STATUS CHECK ==="

if php artisan queue:work --once --timeout=10 > /dev/null 2>&1; then
    print_status "Queue worker can process jobs"
else
    print_warning "Queue worker may have issues"
fi

# 14. Check migrations
echo ""
print_info "=== MIGRATION STATUS ==="

MIGRATION_STATUS=$(php artisan migrate:status 2>/dev/null | grep -c "Ran" || echo "0")
if [ "$MIGRATION_STATUS" -gt 0 ]; then
    print_status "Migrations have been run ($MIGRATION_STATUS migrations)"
else
    print_error "No migrations have been run"
    echo "Run: php artisan migrate"
fi

# 15. Summary and recommendations
echo ""
print_info "=== SUMMARY & RECOMMENDATIONS ==="

echo ""
print_info "Quick fixes for common issues:"
echo "1. Fix permissions: sudo chown -R apache:apache storage/ bootstrap/cache/"
echo "2. Clear cache: php artisan optimize:clear"
echo "3. Run migrations: php artisan migrate"
echo "4. Restart services: sudo systemctl restart httpd php-fpm"
echo "5. Check logs: tail -f storage/logs/laravel.log"

echo ""
print_info "Security recommendations:"
echo "1. Enable HTTPS with Let's Encrypt"
echo "2. Configure firewall (iptables/ufw)"
echo "3. Update system packages regularly"
echo "4. Use strong passwords"
echo "5. Enable AWS CloudTrail for audit logging"

echo ""
print_status "Health check completed!"



