# Quick Start: AWS Production Testing 🚀

## Run Your First Test (30 seconds)

### Step 1: Diagnostic Test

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

**Expected output**: If successful, you'll see "✅ Login successful!" and test results saved.

### Step 2: Full Test Suite

If diagnostic passes, run the comprehensive test:

```bash
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=YourPassword \
TEST_TYPE=full \
./run-aws-production-tests.sh
```

This tests all admin panel pages, forms, tables, and features.

## View Results

### HTML Report (Best)
```bash
open test-results/production-user-journey/production-test-report-*.html
```

### Screenshots
```bash
ls -la test-results/production-user-journey/screenshots/
```

## Common Issues

### ❌ 403 Forbidden
**Fix**: Check user has "Super Admin" role
```bash
# On AWS:
sudo docker exec -it map-hms-app php artisan tinker
# Then: $user = \App\Models\User::where('email', 'admin@mapservices.in')->first();
# Then: $user->hasRole('Super Admin');
```

### ❌ 500 Server Error  
**Fix**: Check Laravel logs
```bash
# On AWS:
sudo docker exec map-hms-app tail -100 storage/logs/laravel.log
```

### ❌ Login Failed
**Fix**: Verify credentials and user is active

## Debug Mode

Run with visible browser:
```bash
HEADED=true \
TEST_TYPE=diagnostic \
./run-aws-production-tests.sh
```

## More Help

See `AWS_PRODUCTION_TESTING_GUIDE.md` for complete documentation.

