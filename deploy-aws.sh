#!/bin/bash

# MAP-HMS AWS Deployment Script
# Run this script on your EC2 instance

echo "🚀 Starting MAP-HMS AWS Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root"
   exit 1
fi

# Navigate to project directory
PROJECT_DIR="/var/www/html"
if [ ! -d "$PROJECT_DIR" ]; then
    PROJECT_DIR="/home/ec2-user/map-hms"
fi

if [ ! -d "$PROJECT_DIR" ]; then
    print_error "Project directory not found. Please specify the correct path."
    exit 1
fi

cd $PROJECT_DIR
print_status "Working in directory: $(pwd)"

# Step 1: Update system packages
print_status "Updating system packages..."
sudo yum update -y

# Step 2: Install required PHP extensions
print_status "Installing PHP extensions..."
sudo yum install -y php-pgsql php-redis php-gd php-mbstring php-xml php-zip php-curl

# Step 3: Install Composer if not present
if ! command -v composer &> /dev/null; then
    print_status "Installing Composer..."
    curl -sS https://getcomposer.org/installer | php
    sudo mv composer.phar /usr/local/bin/composer
fi

# Step 4: Install Node.js and npm if not present
if ! command -v node &> /dev/null; then
    print_status "Installing Node.js..."
    curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
    sudo yum install -y nodejs
fi

# Step 5: Install project dependencies
print_status "Installing PHP dependencies..."
composer install --no-dev --optimize-autoloader

print_status "Installing Node.js dependencies..."
npm install

print_status "Building frontend assets..."
npm run build

# Step 6: Set up environment file
if [ ! -f ".env" ]; then
    print_warning "Creating .env file from template..."
    cp .env.example .env 2>/dev/null || echo "No .env.example found, creating new .env"
fi

# Step 7: Generate application key
print_status "Generating application key..."
php artisan key:generate --force

# Step 8: Set proper permissions
print_status "Setting file permissions..."
sudo chown -R apache:apache storage/
sudo chown -R apache:apache bootstrap/cache/
sudo chmod -R 775 storage/
sudo chmod -R 775 bootstrap/cache/

# Step 9: Run database migrations
print_status "Running database migrations..."
php artisan migrate --force

# Step 10: Seed database
print_status "Seeding database..."
php artisan db:seed --force

# Step 11: Clear and cache configurations
print_status "Clearing and caching configurations..."
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Step 12: Create storage link
print_status "Creating storage link..."
php artisan storage:link

# Step 13: Test connections
print_status "Testing database connection..."
php artisan tinker --execute="DB::connection()->getPdo(); echo 'Database connection successful!';"

print_status "Testing Redis connection..."
php artisan tinker --execute="Redis::ping(); echo 'Redis connection successful!';"

print_status "Testing S3 connection..."
php artisan tinker --execute="Storage::disk('s3')->put('test.txt', 'AWS deployment test'); echo 'S3 connection successful!';"

# Step 14: Restart services
print_status "Restarting web server..."
sudo systemctl restart httpd
sudo systemctl restart php-fpm

# Step 15: Enable services to start on boot
sudo systemctl enable httpd
sudo systemctl enable php-fpm

print_status "✅ Deployment completed successfully!"
print_status "🌐 Application URL: http://13.60.92.37"
print_status "🔧 Admin Panel: http://13.60.92.37/admin"

# Step 16: Health check
print_status "Performing health check..."
sleep 5
if curl -f http://13.60.92.37/healthz > /dev/null 2>&1; then
    print_status "✅ Health check passed!"
else
    print_warning "⚠️ Health check failed. Check logs: tail -f storage/logs/laravel.log"
fi

echo ""
print_status "🎉 MAP-HMS is now deployed on AWS!"
print_status "📋 Next steps:"
print_status "   1. Configure SSL certificate for HTTPS"
print_status "   2. Set up domain name"
print_status "   3. Configure email/SMS services"
print_status "   4. Set up monitoring and backups"



