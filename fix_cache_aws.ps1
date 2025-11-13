# PowerShell script to fix cache configuration on AWS Production Server
# Usage: .\fix_cache_aws.ps1

$EC2_HOST = "13.60.92.37"
$EC2_USER = "ec2-user"
$DEPLOY_PATH = "/var/www/map-hms"
$DOCKER_CONTAINER = "map-hms-app"

Write-Host "Fixing Cache Configuration on AWS Production" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host "Server: $EC2_HOST" -ForegroundColor Yellow
Write-Host ""

# Find SSH key
$SSH_KEY = $null
if ($env:SSH_KEY) {
    $SSH_KEY = $env:SSH_KEY
} elseif (Test-Path "..\map-hms-key.pem") {
    $SSH_KEY = "..\map-hms-key.pem"
} elseif (Test-Path "map-hms-key.pem") {
    $SSH_KEY = "map-hms-key.pem"
} elseif (Test-Path "$env:USERPROFILE\.ssh\map-hms-key.pem") {
    $SSH_KEY = "$env:USERPROFILE\.ssh\map-hms-key.pem"
} else {
    Write-Host "Error: SSH key not found!" -ForegroundColor Red
    Write-Host "Please place map-hms-key.pem in one of these locations:" -ForegroundColor Yellow
    Write-Host "  - ..\map-hms-key.pem" -ForegroundColor Cyan
    Write-Host "  - map-hms-key.pem" -ForegroundColor Cyan
    Write-Host "  - ~\.ssh\map-hms-key.pem" -ForegroundColor Cyan
    Write-Host "Or set SSH_KEY environment variable" -ForegroundColor Cyan
    exit 1
}

Write-Host "SSH Key: $SSH_KEY" -ForegroundColor Yellow
Write-Host ""

# Test SSH connection
Write-Host "Testing SSH connection..." -ForegroundColor Yellow
$testResult = ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST" "echo 'SSH connection successful'" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "SSH connection failed!" -ForegroundColor Red
    Write-Host $testResult -ForegroundColor Red
    exit 1
}
Write-Host "SSH connection successful" -ForegroundColor Green
Write-Host ""

Write-Host "Starting cache configuration fix..." -ForegroundColor Green
Write-Host ""

# Create commands to execute on remote server
$commands = @"
set -e
cd $DEPLOY_PATH || { echo "Error: Project directory not found"; exit 1; }
echo "Found project at: $DEPLOY_PATH"
echo ""
echo "Creating backup of .env file..."
if [ -f .env ]; then
    cp .env .env.backup.`$(date +%Y%m%d_%H%M%S)
    echo "Backup created"
fi
echo ""
echo "Updating CACHE_STORE setting..."
if grep -q "^CACHE_STORE" .env 2>/dev/null; then
    sed -i 's/^CACHE_STORE=.*/CACHE_STORE=database/' .env
    echo "Updated existing CACHE_STORE"
else
    echo "" >> .env
    echo "CACHE_STORE=database" >> .env
    echo "Added CACHE_STORE=database"
fi
echo ""
echo "Current CACHE_STORE setting:"
grep "^CACHE_STORE" .env || echo "CACHE_STORE not found"
echo ""
echo "Creating cache table migration..."
sudo docker exec $DOCKER_CONTAINER php artisan cache:table 2>/dev/null || echo "Cache table migration check done"
echo ""
echo "Running database migrations..."
sudo docker exec $DOCKER_CONTAINER php artisan migrate --force
echo "Migrations completed"
echo ""
echo "Clearing all caches..."
sudo docker exec $DOCKER_CONTAINER php artisan cache:clear
sudo docker exec $DOCKER_CONTAINER php artisan config:clear
sudo docker exec $DOCKER_CONTAINER php artisan route:clear
sudo docker exec $DOCKER_CONTAINER php artisan view:clear
echo "All caches cleared"
echo ""
echo "Restarting Docker container..."
sudo docker restart $DOCKER_CONTAINER || echo "Could not restart container"
echo ""
echo "Cache configuration fixed successfully!"
"@

# Execute commands via SSH
Write-Host "Executing fix commands on server..." -ForegroundColor Yellow
$commands | ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$EC2_USER@$EC2_HOST"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Cache configuration fix completed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Test the application at: https://admin.mapservices.in" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "  1. Test login in the mobile app" -ForegroundColor White
    Write-Host "  2. Verify the server configuration error is resolved" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "Fix failed. Please check the error messages above." -ForegroundColor Red
    exit 1
}
