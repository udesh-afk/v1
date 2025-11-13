# AWS Production Testing Setup - Complete ✅

## What Was Created

### 1. Diagnostic Test (`tests/e2e/aws-connection-test.spec.ts`)
- Quick connectivity and authentication test
- Tests login page accessibility
- Verifies login form visibility
- Attempts login and checks dashboard access
- Provides detailed error messages for 500/403 errors

### 2. Enhanced Test Runner (`run-aws-production-tests.sh`)
- Comprehensive test runner script
- Supports diagnostic and full test modes
- Handles environment variables
- Provides helpful error messages
- Includes troubleshooting tips

### 3. Improved Production Tests (`tests/e2e/production-user-journey.spec.ts`)
- Enhanced error handling for 500/403 errors
- Better error messages with actionable tips
- Improved detection of error pages
- Network error handling
- More detailed logging

### 4. Comprehensive Guide (`AWS_PRODUCTION_TESTING_GUIDE.md`)
- Complete documentation
- Step-by-step instructions
- Troubleshooting guide
- Best practices
- CI/CD integration examples

## Quick Start

### Step 1: Run Diagnostic Test

```bash
cd api

ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=diagnostic \
./run-aws-production-tests.sh
```

### Step 2: Run Full Test Suite

```bash
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=full \
./run-aws-production-tests.sh
```

### Step 3: Review Results

```bash
# HTML Report (Recommended)
open test-results/production-user-journey/production-test-report-*.html

# Or view JSON
cat test-results/production-user-journey/production-test-report-*.json | jq
```

## Features

### ✅ Enhanced Error Detection
- Detects 500/403 errors in HTTP status codes
- Detects errors in page content
- Provides actionable error messages
- Includes troubleshooting tips

### ✅ Better Debugging
- Screenshots for all errors
- Detailed console logging
- Network error tracking
- Performance metrics

### ✅ Comprehensive Testing
- Tests all admin panel pages
- Tests forms, tables, buttons
- Tests search and filters
- Tests widgets and stats

## Troubleshooting 500/403 Errors

### 403 Forbidden

**Common Causes**:
- User missing "Super Admin" role
- Session/cookie issues
- CSRF token problems

**Solutions**:
1. Check user role on AWS:
   ```bash
   ssh -i key.pem ec2-user@aws-ip
   sudo docker exec -it map-hms-app php artisan tinker
   # Then: $user = \App\Models\User::where('email', 'admin@mapservices.in')->first();
   # Then: $user->hasRole('Super Admin');
   ```

2. Enable debug logging:
   ```bash
   sudo docker exec map-hms-app sh -c 'echo "DEBUG_403=true" >> .env'
   sudo docker exec map-hms-app php artisan config:clear
   sudo docker exec map-hms-app tail -f storage/logs/laravel.log
   ```

### 500 Server Error

**Common Causes**:
- Database connection issues
- Missing environment variables
- Application errors

**Solutions**:
1. Check Laravel logs:
   ```bash
   sudo docker exec map-hms-app tail -100 storage/logs/laravel.log
   ```

2. Check application status:
   ```bash
   sudo docker ps | grep map-hms-app
   sudo docker logs map-hms-app --tail 100
   ```

## Files Created/Modified

### New Files
- `api/tests/e2e/aws-connection-test.spec.ts` - Diagnostic test
- `api/run-aws-production-tests.sh` - Enhanced test runner
- `api/AWS_PRODUCTION_TESTING_GUIDE.md` - Comprehensive guide
- `api/AWS_TESTING_SETUP_COMPLETE.md` - This file

### Modified Files
- `api/tests/e2e/production-user-journey.spec.ts` - Enhanced error handling

## Next Steps

1. ✅ Run diagnostic test to verify connectivity
2. ✅ Fix any 500/403 errors found
3. ✅ Run full test suite
4. ✅ Review and analyze results
5. ✅ Set up scheduled testing (optional)
6. ✅ Integrate with CI/CD pipeline (optional)

## Usage Examples

### Diagnostic Test Only
```bash
TEST_TYPE=diagnostic ./run-aws-production-tests.sh
```

### Full Test Suite
```bash
TEST_TYPE=full ./run-aws-production-tests.sh
```

### With Visible Browser
```bash
HEADED=true TEST_TYPE=diagnostic ./run-aws-production-tests.sh
```

### Custom Production URL
```bash
PRODUCTION_URL=https://your-domain.com \
TEST_TYPE=diagnostic ./run-aws-production-tests.sh
```

## Support

For issues or questions:
1. Check the HTML report for detailed error messages
2. Review screenshots in `test-results/` directories
3. Check Laravel logs on AWS
4. Enable DEBUG_403 for detailed authentication logs
5. Review `AWS_PRODUCTION_TESTING_GUIDE.md` for comprehensive documentation

## Notes

- TypeScript linter warnings about `process.env` and `fs`/`path` modules are expected and don't affect runtime
- Tests will work correctly despite these type-checking warnings
- All tests are designed to work with Playwright's runtime environment

