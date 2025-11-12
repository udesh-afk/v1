# AWS Production Testing - Ready to Use! ✅

## What's Been Set Up

✅ **Diagnostic Test** - Quick connectivity check  
✅ **Enhanced Test Runner** - Comprehensive test execution  
✅ **Improved Error Handling** - Better 500/403 error detection  
✅ **Comprehensive Documentation** - Complete guides and troubleshooting

## Quick Start (Choose One)

### Option 1: Using the Test Script (Recommended)

```bash
cd api

# Diagnostic test (quick check)
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=diagnostic \
./run-aws-production-tests.sh

# Full test suite (comprehensive)
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=full \
./run-aws-production-tests.sh
```

### Option 2: Using npm Scripts

```bash
cd api

# Set environment variables first
export ADMIN_EMAIL=admin@mapservices.in
export ADMIN_PASSWORD=YourPassword

# Run diagnostic test
npm run test:aws:diagnostic

# Run full test suite
npm run test:aws:full
```

### Option 3: Direct Playwright Command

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
```

## Files Created

1. **`tests/e2e/aws-connection-test.spec.ts`** - Diagnostic test
2. **`run-aws-production-tests.sh`** - Test runner script
3. **`AWS_PRODUCTION_TESTING_GUIDE.md`** - Complete guide
4. **`QUICK_START_AWS_TESTING.md`** - Quick reference
5. **`AWS_TESTING_SETUP_COMPLETE.md`** - Setup summary

## What Gets Tested

### Diagnostic Test
- ✅ Connection to login page
- ✅ Login form visibility
- ✅ Login functionality
- ✅ Dashboard accessibility

### Full Test Suite
- ✅ All admin panel pages
- ✅ Forms, tables, buttons
- ✅ Search and filters
- ✅ Widgets and stats
- ✅ Performance metrics

## View Results

### HTML Report (Recommended)
```bash
open test-results/production-user-journey/production-test-report-*.html
```

### JSON Report
```bash
cat test-results/production-user-journey/production-test-report-*.json | jq
```

### Screenshots
```bash
ls -la test-results/production-user-journey/screenshots/
```

## Troubleshooting 500/403 Errors

### 403 Forbidden
**Cause**: User missing "Super Admin" role

**Fix**: Check user role on AWS
```bash
ssh -i key.pem ec2-user@aws-ip
sudo docker exec -it map-hms-app php artisan tinker
# Then:
$user = \App\Models\User::where('email', 'admin@mapservices.in')->first();
$user->hasRole('Super Admin');  // Should return true
```

### 500 Server Error
**Cause**: Application error

**Fix**: Check Laravel logs
```bash
ssh -i key.pem ec2-user@aws-ip
sudo docker exec map-hms-app tail -100 storage/logs/laravel.log
```

### Enable Debug Logging
```bash
ssh -i key.pem ec2-user@aws-ip
sudo docker exec map-hms-app sh -c 'echo "DEBUG_403=true" >> .env'
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app tail -f storage/logs/laravel.log
```

## Next Steps

1. ✅ Run diagnostic test to verify connectivity
2. ✅ Fix any 500/403 errors found
3. ✅ Run full test suite
4. ✅ Review HTML reports
5. ✅ Set up scheduled testing (optional)

## Documentation

- **Quick Start**: `QUICK_START_AWS_TESTING.md`
- **Complete Guide**: `AWS_PRODUCTION_TESTING_GUIDE.md`
- **Setup Summary**: `AWS_TESTING_SETUP_COMPLETE.md`

## Support

For issues:
1. Check HTML report for detailed errors
2. Review screenshots in test-results directories
3. Check Laravel logs on AWS
4. Enable DEBUG_403 for detailed auth logs
5. Review troubleshooting section in guide

---

**Ready to test!** Start with the diagnostic test to verify everything works. 🚀

