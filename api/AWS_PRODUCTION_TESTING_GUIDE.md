# AWS Production Testing Guide

## Overview

This guide provides comprehensive instructions for testing your admin panel on AWS production using Playwright. It covers setup, execution, debugging, and troubleshooting common issues like 500/403 errors.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Test Types](#test-types)
4. [Running Tests](#running-tests)
5. [Understanding Results](#understanding-results)
6. [Debugging 500/403 Errors](#debugging-500403-errors)
7. [Troubleshooting](#troubleshooting)
8. [Best Practices](#best-practices)
9. [CI/CD Integration](#cicd-integration)

## Prerequisites

### Local Requirements

1. **Node.js** (v18+)
   ```bash
   node --version  # Should be 18+
   ```

2. **Playwright** installed
   ```bash
   cd api
   npm install
   npx playwright install chromium
   ```

3. **Admin Credentials**
   - Valid admin email
   - Admin password
   - Admin user must have "Super Admin" role

### AWS Requirements

1. **AWS Instance Accessible**
   - Production URL accessible from your machine
   - No firewall blocking access
   - Security groups allow HTTP/HTTPS

2. **Admin User Setup**
   - Admin user exists in database
   - Admin user has "Super Admin" role
   - Admin user is active (not archived)

3. **Laravel Configuration**
   - Application running on AWS
   - Database connection working
   - Session storage configured
   - CSRF protection enabled

## Quick Start

### Step 1: Run Diagnostic Test

Start with the diagnostic test to verify basic connectivity:

```bash
cd api

ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=diagnostic \
./run-aws-production-tests.sh
```

This will:
- ✅ Test connection to login page
- ✅ Verify login form is visible
- ✅ Attempt login
- ✅ Check dashboard accessibility

### Step 2: Run Full Test Suite

If diagnostic test passes, run the full test suite:

```bash
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=full \
./run-aws-production-tests.sh
```

### Step 3: Review Results

Check the generated reports:

```bash
# HTML Report (Recommended)
open test-results/production-user-journey/production-test-report-*.html

# Or view JSON
cat test-results/production-user-journey/production-test-report-*.json | jq

# Or view Markdown
cat test-results/production-user-journey/production-test-report-*.md
```

## Test Types

### 1. Diagnostic Test

**Purpose**: Quick connectivity and authentication check

**File**: `tests/e2e/aws-connection-test.spec.ts`

**What it tests**:
- Can reach login page (HTTP 200)
- Login form is visible
- Login works with provided credentials
- Dashboard is accessible after login

**When to use**:
- First time testing
- After deployment
- When experiencing 500/403 errors
- Before running full test suite

**Run**:
```bash
TEST_TYPE=diagnostic ./run-aws-production-tests.sh
```

### 2. Full Production Test

**Purpose**: Comprehensive testing of all admin panel pages

**File**: `tests/e2e/production-user-journey.spec.ts`

**What it tests**:
- All admin panel pages
- Forms, tables, buttons
- Search and filters
- Widgets and stats
- Performance metrics

**When to use**:
- After diagnostic test passes
- Regular health checks
- Before major releases
- After configuration changes

**Run**:
```bash
TEST_TYPE=full ./run-aws-production-tests.sh
```

## Running Tests

### Option 1: Using the Test Script (Recommended)

```bash
cd api

# Diagnostic test
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=diagnostic \
./run-aws-production-tests.sh

# Full test suite
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=full \
./run-aws-production-tests.sh

# With visible browser (for debugging)
HEADED=true \
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=diagnostic \
./run-aws-production-tests.sh
```

### Option 2: Direct Playwright Command

```bash
cd api

# Diagnostic test
PRODUCTION_URL=https://admin.mapservices.in \
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
npx playwright test tests/e2e/aws-connection-test.spec.ts

# Full test suite
PRODUCTION_URL=https://admin.mapservices.in \
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
npx playwright test tests/e2e/production-user-journey.spec.ts

# With visible browser
HEADED=true npx playwright test tests/e2e/aws-connection-test.spec.ts
```

### Option 3: Using npm Scripts

```bash
cd api

# Set environment variables
export PRODUCTION_URL=https://admin.mapservices.in
export ADMIN_EMAIL=admin@mapservices.in
export ADMIN_PASSWORD=YourPassword

# Run production tests
npm run test:production
```

## Understanding Results

### Test Status Indicators

- ✅ **Success**: Page/feature works correctly
- ❌ **Error**: Page/feature has errors (500, 403, 404)
- ⚠️ **Warning**: Page loads but some features missing
- ⏭️ **Skipped**: Optional page/feature skipped

### Report Formats

#### 1. HTML Report (Recommended)

**Location**: `test-results/production-user-journey/production-test-report-*.html`

**Features**:
- Visual summary with color-coded status
- Detailed page-by-page results
- Feature-level breakdown
- Screenshot links
- Performance metrics

**View**:
```bash
open test-results/production-user-journey/production-test-report-*.html
```

#### 2. JSON Report

**Location**: `test-results/production-user-journey/production-test-report-*.json`

**Use cases**:
- CI/CD integration
- Automated analysis
- Custom reporting tools

**View**:
```bash
cat test-results/production-user-journey/production-test-report-*.json | jq
```

#### 3. Markdown Report

**Location**: `test-results/production-user-journey/production-test-report-*.md`

**Use cases**:
- Quick review in terminal
- Documentation
- Issue tracking

**View**:
```bash
cat test-results/production-user-journey/production-test-report-*.md
```

### Screenshots

**Location**: `test-results/production-user-journey/screenshots/`

**Contents**:
- Login page screenshots
- Error screenshots (403, 500)
- Page screenshots for each test
- Before/after screenshots

## Debugging 500/403 Errors

### 403 Forbidden Errors

**Symptoms**:
- HTTP 403 status code
- "Access denied" message
- Cannot access admin pages after login

**Common Causes**:
1. User missing "Super Admin" role
2. Session/cookie issues
3. CSRF token problems
4. Middleware blocking access

**Solutions**:

#### 1. Verify User Role

SSH into AWS and check user roles:

```bash
# SSH to AWS
ssh -i your-key.pem ec2-user@your-aws-ip

# Check user roles
sudo docker exec -it map-hms-app php artisan tinker

# In tinker:
$user = \App\Models\User::where('email', 'admin@mapservices.in')->first();
$user->roles->pluck('name');  // Should include "Super Admin"
$user->hasRole('Super Admin');  // Should return true
```

#### 2. Enable Debug Logging

Enable DEBUG_403 on AWS:

```bash
# SSH to AWS
ssh -i your-key.pem ec2-user@your-aws-ip

# Enable DEBUG_403
sudo docker exec map-hms-app sh -c 'echo "DEBUG_403=true" >> .env'

# Clear config cache
sudo docker exec map-hms-app php artisan config:clear

# Check logs
sudo docker exec map-hms-app tail -f storage/logs/laravel.log
```

#### 3. Check Middleware

Verify `SuperAdminAccess` middleware is working:

```bash
# Check middleware logs
sudo docker exec map-hms-app grep -i "SuperAdminAccess" storage/logs/laravel.log | tail -20
```

### 500 Server Errors

**Symptoms**:
- HTTP 500 status code
- "Server Error" message
- "Whoops" error page

**Common Causes**:
1. Database connection issues
2. Missing environment variables
3. Application errors
4. Memory/timeout issues

**Solutions**:

#### 1. Check Laravel Logs

```bash
# SSH to AWS
ssh -i your-key.pem ec2-user@your-aws-ip

# View recent logs
sudo docker exec map-hms-app tail -100 storage/logs/laravel.log

# Search for errors
sudo docker exec map-hms-app grep -i "error\|exception" storage/logs/laravel.log | tail -50
```

#### 2. Check Application Status

```bash
# Check if application is running
sudo docker ps | grep map-hms-app

# Check application logs
sudo docker logs map-hms-app --tail 100

# Check database connection
sudo docker exec map-hms-app php artisan db:show
```

#### 3. Verify Environment Variables

```bash
# Check .env file
sudo docker exec map-hms-app cat .env | grep -E "DB_|APP_|SESSION_"

# Test database connection
sudo docker exec map-hms-app php artisan tinker
# In tinker:
DB::connection()->getPdo();
```

## Troubleshooting

### Test Fails at Login

**Problem**: Cannot login to admin panel

**Checklist**:
- [ ] Credentials are correct
- [ ] Production URL is accessible
- [ ] Admin account is active
- [ ] Network connectivity is working
- [ ] Login page loads (HTTP 200)

**Debug**:
```bash
# Run with visible browser
HEADED=true \
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=diagnostic \
./run-aws-production-tests.sh
```

### Browser Not Found

**Problem**: `Executable doesn't exist`

**Solution**:
```bash
npx playwright install chromium
```

### Timeout Errors

**Problem**: Tests timing out

**Solutions**:
1. Increase timeout in `playwright.config.ts`
2. Check production server is responsive
3. Verify network connectivity
4. Check if server is under heavy load

### Screenshots Not Captured

**Problem**: Screenshot directory missing

**Solution**:
```bash
mkdir -p api/test-results/production-user-journey/screenshots
```

### Session/Cookie Issues

**Problem**: Login works but subsequent requests fail

**Solutions**:
1. Check session storage configuration
2. Verify CSRF tokens are being handled
3. Check cookie domain settings
4. Verify session middleware is working

## Best Practices

### 1. Use Dedicated Test Account

- Create a separate admin user for testing
- Ensure it has "Super Admin" role
- Use strong credentials
- Document credentials securely

### 2. Run Tests During Low Traffic

- Schedule tests during off-peak hours
- Avoid impacting real users
- Monitor AWS resources during tests

### 3. Regular Health Checks

- Run diagnostic test daily
- Run full test suite weekly
- Monitor trends over time
- Set up alerts for failures

### 4. Review Reports Thoroughly

- Check HTML reports for visual feedback
- Review screenshots for UI issues
- Analyze JSON reports for trends
- Document known issues

### 5. Keep Tests Updated

- Add tests for new features
- Update tests when UI changes
- Remove obsolete tests
- Maintain test documentation

## CI/CD Integration

### GitHub Actions Example

```yaml
name: AWS Production Tests

on:
  schedule:
    - cron: '0 0 * * *'  # Daily at midnight
  workflow_dispatch:

jobs:
  test-production:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Install Playwright
        working-directory: api
        run: |
          npm install
          npx playwright install chromium
      
      - name: Run Diagnostic Test
        working-directory: api
        env:
          PRODUCTION_URL: ${{ secrets.PRODUCTION_URL }}
          ADMIN_EMAIL: ${{ secrets.ADMIN_EMAIL }}
          ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}
        run: |
          TEST_TYPE=diagnostic ./run-aws-production-tests.sh
      
      - name: Run Full Test Suite
        working-directory: api
        env:
          PRODUCTION_URL: ${{ secrets.PRODUCTION_URL }}
          ADMIN_EMAIL: ${{ secrets.ADMIN_EMAIL }}
          ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}
        run: |
          TEST_TYPE=full ./run-aws-production-tests.sh
        continue-on-error: true
      
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: production-test-results
          path: |
            api/test-results/production-user-journey/
            api/test-results/aws-connection-test/
```

### Scheduled Testing

Set up a cron job for regular testing:

```bash
# Add to crontab
0 2 * * * cd /path/to/MAP/api && \
  PRODUCTION_URL=https://admin.mapservices.in \
  ADMIN_EMAIL=admin@mapservices.in \
  ADMIN_PASSWORD=YourPassword \
  TEST_TYPE=diagnostic \
  ./run-aws-production-tests.sh >> test-results/cron.log 2>&1
```

## Quick Reference

### Common Commands

```bash
# Diagnostic test
TEST_TYPE=diagnostic ./run-aws-production-tests.sh

# Full test suite
TEST_TYPE=full ./run-aws-production-tests.sh

# With visible browser
HEADED=true TEST_TYPE=diagnostic ./run-aws-production-tests.sh

# Custom production URL
PRODUCTION_URL=https://your-domain.com \
TEST_TYPE=diagnostic ./run-aws-production-tests.sh
```

### Check User Role on AWS

```bash
ssh -i key.pem ec2-user@aws-ip
sudo docker exec -it map-hms-app php artisan tinker
# Then: $user = \App\Models\User::where('email', 'admin@mapservices.in')->first();
# Then: $user->hasRole('Super Admin');
```

### Enable Debug Logging

```bash
ssh -i key.pem ec2-user@aws-ip
sudo docker exec map-hms-app sh -c 'echo "DEBUG_403=true" >> .env'
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app tail -f storage/logs/laravel.log
```

### View Test Results

```bash
# HTML report
open api/test-results/production-user-journey/production-test-report-*.html

# JSON report
cat api/test-results/production-user-journey/production-test-report-*.json | jq

# Screenshots
ls -la api/test-results/production-user-journey/screenshots/
```

## Support

For issues or questions:

1. Check the HTML report for detailed error messages
2. Review screenshots in `test-results/` directories
3. Check console errors in the report
4. Review network errors in the report
5. Check Laravel logs on AWS
6. Enable DEBUG_403 for detailed authentication logs

## Next Steps

1. ✅ Run diagnostic test to verify connectivity
2. ✅ Fix any 500/403 errors found
3. ✅ Run full test suite
4. ✅ Review and analyze results
5. ✅ Set up scheduled testing
6. ✅ Integrate with CI/CD pipeline

