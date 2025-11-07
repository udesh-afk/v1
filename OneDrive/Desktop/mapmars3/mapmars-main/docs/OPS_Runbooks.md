# MAP-HMS Operations Runbooks

Operational procedures and commands for MAP-HMS deployment and maintenance.

## Development Environment

### Local Setup
```bash
# Clone and setup
git clone <repository-url>
cd MAP

# API setup
cd api
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed

# Mobile setup
cd ../mobile
npm install
cp app.config.sample.json app.config.json

# Start services
cd ../api
php artisan serve &

cd ../mobile
npm start &
```

### Development Commands
```bash
# Make commands (if available)
make setup          # Full development setup
make test           # Run all tests
make review         # Generate review reports
make demo           # Setup demo environment

# Manual commands
cd api
php artisan migrate:fresh --seed    # Reset database
php artisan queue:work              # Start queue worker
php artisan horizon                 # Start queue dashboard
php artisan telescope               # Start debugging dashboard
```

## Database Operations

### Migrations
```bash
# Create new migration
php artisan make:migration create_new_table

# Run migrations
php artisan migrate                 # Run pending migrations
php artisan migrate:fresh           # Drop all tables and re-run
php artisan migrate:fresh --seed    # Fresh install with seeders
php artisan migrate:rollback        # Rollback last batch
php artisan migrate:rollback --step=3  # Rollback 3 batches

# Check migration status
php artisan migrate:status          # Show migration status
```

### Database Maintenance
```bash
# Database backup (SQLite)
cp database/database.sqlite database/backups/backup-$(date +%Y%m%d-%H%M%S).sqlite

# Database restore
cp database/backups/backup-20240101-120000.sqlite database/database.sqlite

# Database optimization
php artisan tinker
>>> DB::statement('VACUUM;')  # SQLite optimization
>>> DB::statement('ANALYZE;') # Update statistics
```

### Seeding
```bash
# Run all seeders
php artisan db:seed

# Run specific seeder
php artisan db:seed --class=DemoTenantSeeder

# Create demo tenant
php artisan make:demo-tenant

# Refresh with seeders
php artisan migrate:fresh --seed
```

## Queue Management

### Queue Operations
```bash
# Start queue worker
php artisan queue:work              # Default queue
php artisan queue:work --queue=high,default  # Multiple queues
php artisan queue:work --timeout=60 --memory=512  # Resource limits

# Queue monitoring with Horizon
php artisan horizon                 # Start Horizon dashboard
php artisan horizon:status          # Check Horizon status
php artisan horizon:terminate       # Graceful shutdown

# Failed jobs
php artisan queue:failed            # List failed jobs
php artisan queue:retry all         # Retry all failed jobs
php artisan queue:retry 5           # Retry specific job
php artisan queue:flush             # Delete all failed jobs
```

### Job Management
```bash
# Dispatch jobs manually
php artisan tinker
>>> ProcessOutPassApproval::dispatch($outPass, $user);

# Check job status
php artisan queue:monitor default --max=100

# Clear specific queue
php artisan queue:clear default
```

## Cache Management

### Cache Operations
```bash
# Clear all caches
php artisan cache:clear             # Application cache
php artisan config:clear            # Configuration cache
php artisan route:clear             # Route cache
php artisan view:clear              # View cache
php artisan optimize:clear          # Clear all caches

# Cache optimization
php artisan config:cache            # Cache configuration
php artisan route:cache             # Cache routes
php artisan view:cache              # Cache views
php artisan optimize                # Cache config, routes, views

# Redis operations
php artisan tinker
>>> Cache::flush()                  # Clear all cache
>>> Cache::forget('key')            # Clear specific key
>>> Cache::remember('key', 3600, fn() => expensiveOperation())
```

## Log Management

### Log Operations
```bash
# View logs
tail -f storage/logs/laravel.log    # Real-time logs
tail -f storage/logs/laravel.log | grep ERROR  # Error logs only
grep "OutPass" storage/logs/laravel.log  # Specific module logs

# Log rotation
php artisan log:clear               # Clear old logs (if command exists)
sudo logrotate /etc/logrotate.d/laravel  # System log rotation

# Log levels
# In .env: LOG_LEVEL=debug|info|warning|error
php artisan config:clear            # Apply log level changes
```

### Monitoring Logs
```bash
# Monitor specific patterns
tail -f storage/logs/laravel.log | grep -E "(ERROR|CRITICAL)"

# Monitor API requests
tail -f storage/logs/laravel.log | grep "HTTP"

# Monitor queue jobs
tail -f storage/logs/laravel.log | grep "Processing\|Processed"
```

## Health Checks

### Application Health
```bash
# Basic health check
curl http://localhost:8000/api/health

# Detailed health check
php artisan tinker
>>> app('health')->check()          # If health package installed

# Database connectivity
php artisan tinker
>>> DB::connection()->getPdo()

# Cache connectivity
php artisan tinker
>>> Cache::store()->get('test')     # Test cache
>>> Redis::ping()                   # Test Redis
```

### System Resources
```bash
# Disk space
df -h

# Memory usage
free -h

# Process monitoring
ps aux | grep php
top -p $(pgrep -f "php artisan")

# Network connectivity
curl -I http://localhost:8000
telnet localhost 8000
```

## Feature Flags

### Feature Flag Management
```bash
# Check feature flags
php artisan tinker
>>> config('features.laundry_module')
>>> Feature::isEnabled('sports_module')

# Update feature flags
# Edit .env file
FEATURE_LAUNDRY=true
FEATURE_SPORTS=false

# Apply changes
php artisan config:clear

# Feature flag testing
php artisan tinker
>>> Feature::enable('laundry_module')
>>> Feature::disable('sports_module')
```

## Mobile App Operations

### Mobile Development
```bash
# Start Metro bundler
cd mobile
npm start

# Run on devices
npm run android                    # Android emulator/device
npm run ios                        # iOS simulator/device

# Build for production
npm run build:android              # Android APK/AAB
npm run build:ios                  # iOS archive

# Testing
npm test                           # Run tests
npm run test:watch                 # Watch mode
npm run test:coverage              # Coverage report
```

### Mobile Debugging
```bash
# Android debugging
adb logcat | grep "ReactNative"
npx react-native log-android

# iOS debugging
npx react-native log-ios
xcrun simctl spawn booted log stream --predicate 'process == "mobile"'

# Metro debugging
npx react-native start --reset-cache
npx react-native start --verbose
```

## Backup and Recovery

### Data Backup
```bash
# Database backup
./scripts/db-dump.sh               # Custom backup script
cp database/database.sqlite backups/db-$(date +%Y%m%d).sqlite

# File storage backup
tar -czf backups/storage-$(date +%Y%m%d).tar.gz storage/app/

# Configuration backup
cp .env backups/env-$(date +%Y%m%d).env
```

### Recovery Procedures
```bash
# Database recovery
./scripts/db-restore.sh backup-file.sqlite

# Application recovery
git checkout main
composer install --no-dev
php artisan migrate
php artisan cache:clear
php artisan config:cache
```

## Performance Monitoring

### Application Performance
```bash
# Laravel Telescope (development)
php artisan telescope:install
php artisan migrate
# Access at http://localhost:8000/telescope

# Query monitoring
php artisan tinker
>>> DB::enableQueryLog()
>>> // Your code
>>> dd(DB::getQueryLog())

# Memory usage
php artisan tinker
>>> memory_get_usage(true)
>>> memory_get_peak_usage(true)
```

### System Performance
```bash
# CPU and memory monitoring
htop
iostat -x 1                        # I/O statistics
vmstat 1                           # Virtual memory stats

# Network monitoring
netstat -tuln                      # Network connections
ss -tuln                           # Modern netstat
```

## Security Operations

### Security Monitoring
```bash
# Check for security updates
composer audit                     # Check for vulnerable packages
npm audit                          # Check mobile dependencies

# Security logs
tail -f storage/logs/laravel.log | grep -i "security\|unauthorized\|failed"

# Access logs
tail -f /var/log/nginx/access.log  # Web server access logs
tail -f /var/log/nginx/error.log   # Web server error logs
```

### Security Maintenance
```bash
# Update dependencies
composer update                    # Update PHP dependencies
npm update                         # Update mobile dependencies

# Clear sensitive data
php artisan tinker
>>> DB::table('password_resets')->delete()  # Clear password resets
>>> PersonalAccessToken::where('expires_at', '<', now())->delete()

# Security headers check
curl -I http://localhost:8000 | grep -i "security\|x-"
```

## Deployment Operations

### Pre-deployment Checks
```bash
# Run all tests
vendor/bin/pest                    # API tests
cd mobile && npm test              # Mobile tests

# Code quality checks
./vendor/bin/pint --test           # Code style check
./vendor/bin/phpstan analyse       # Static analysis

# Security checks
composer audit                     # Dependency audit
npm audit                          # Mobile dependency audit
```

### Deployment Steps
```bash
# Pull latest code
git pull origin main

# Install dependencies
composer install --no-dev --optimize-autoloader

# Run migrations
php artisan migrate --force

# Clear and cache
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Restart services
sudo supervisorctl restart laravel-worker:*
sudo systemctl reload nginx
```

### Post-deployment Verification
```bash
# Health checks
curl http://localhost:8000/api/health

# Check queue workers
php artisan queue:monitor

# Verify feature flags
php artisan tinker
>>> config('features')

# Monitor logs
tail -f storage/logs/laravel.log
```

## Troubleshooting

### Common Issues
```bash
# Permission issues
sudo chown -R www-data:www-data storage bootstrap/cache
sudo chmod -R 755 storage bootstrap/cache

# Cache issues
php artisan optimize:clear
php artisan config:clear

# Queue issues
php artisan queue:restart
php artisan horizon:terminate

# Database issues
php artisan migrate:status
php artisan db:show
```

### Emergency Procedures
```bash
# Emergency maintenance mode
php artisan down --message="Maintenance in progress"

# Emergency queue restart
php artisan queue:restart
sudo supervisorctl restart all

# Emergency database recovery
cp backups/latest-backup.sqlite database/database.sqlite
php artisan migrate:status
```

## Monitoring and Alerting

### Application Monitoring
```bash
# Error monitoring (Sentry)
# Check Sentry dashboard for errors
# Configure alerts in Sentry

# Performance monitoring
# Use Laravel Telescope in development
# Configure APM in production

# Log monitoring
# Use log aggregation tools (ELK stack, CloudWatch, etc.)
```

### System Monitoring
```bash
# Server monitoring
# CPU, memory, disk usage
# Network connectivity
# Database performance

# Application monitoring
# Response times
# Error rates
# Queue processing times
```

---

*Operations runbook version: v1.0*
*Owner: MAP Co-Pilot*
