# Quick Fix Guide - Rector UAT Testing

**Goal**: Enable Rector UAT testing by fixing tenant subdomain requirement

**Estimated Time**: 30 minutes

---

## Step 1: Configure Local Subdomains (5 minutes)

### Option A: Edit /etc/hosts (Recommended)
```bash
sudo vim /etc/hosts

# Add these lines:
127.0.0.1 ashoka.localhost
127.0.0.1 jnu.localhost  
127.0.0.1 iitd.localhost
127.0.0.1 du.localhost
```

### Option B: Use dnsmasq (Alternative)
```bash
# Install dnsmasq
brew install dnsmasq

# Configure wildcard DNS
echo 'address=/.localhost/127.0.0.1' > /usr/local/etc/dnsmasq.conf
sudo brew services start dnsmasq
```

---

## Step 2: Update Playwright Tests (5 minutes)

Edit `api/tests/e2e/rector-uat-test.spec.ts`:

```typescript
// Change this line:
await page.goto(`${baseURL}/campus-manager/login`);

// To this:
await page.goto(`http://ashoka.localhost:8000/campus-manager/login`);

// Also update baseURL:
const baseURL = 'http://ashoka.localhost:8000';
```

---

## Step 3: Test Web Interface (10 minutes)

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# 1. Verify Laravel server is running
php artisan serve

# 2. Test campus-manager login page
curl -s -o /dev/null -w '%{http_code}' http://ashoka.localhost:8000/campus-manager/login
# Expected: 200

# 3. Run Playwright tests  
npx playwright test tests/e2e/rector-uat-test.spec.ts --headed

# 4. Check screenshots in test-results/rector-uat/
ls -la test-results/rector-uat/
```

---

## Step 4: Test API Endpoints (5 minutes)

### Option A: Temporarily Allow Rector in LoginPolicy

Edit `api/app/Policies/Auth/LoginPolicy.php`:

```php
// Line 20: Add 'rector' to mobile roles temporarily
$mobileRoles = ['student', 'guard', 'warden', 'hksupervisor', 'rmsupervisor', 'laundrymanager', 'sportsmanager', 'rector'];
```

### Option B: Test API with subdomain

Update `test-rector-api-manual.sh`:
```bash
BASE_URL="http://ashoka.localhost:8000"
```

Then run:
```bash
./test-rector-api-manual.sh
```

---

## Step 5: Verify Results (5 minutes)

### Web Interface Checklist
- [ ] ✅ Login page loads (HTTP 200)
- [ ] ✅ Can login as rector@ashoka.edu / password  
- [ ] ✅ Dashboard displays without errors
- [ ] ✅ Navigation menu works
- [ ] ✅ All 16 resource pages load
- [ ] ✅ No 500 errors on valid URLs
- [ ] ✅ Screenshots captured successfully

### API Endpoints Checklist  
- [ ] ✅ Login returns access token
- [ ] ✅ /v1/rector/dashboard returns data
- [ ] ✅ /v1/rector/approvals returns data
- [ ] ✅ /v1/rector/incidents returns data
- [ ] ✅ /v1/rector/hostels/health returns data
- [ ] ✅ /v1/rector/analytics returns data

---

## Expected Results

### Success Indicators

**Web Interface**:
```
✓ Dashboard: HTTP 200
✓ Students: HTTP 200  
✓ Out Passes: HTTP 200
✓ Hostels: HTTP 200
✓ Rooms: HTTP 200
✓ Navigation menu: All links work
✓ No 500/404 errors
```

**API Endpoints**:
```
✓ Dashboard: SUCCESS  
✓ Approvals: SUCCESS
✓ Incidents: SUCCESS
✓ Hostels Health: SUCCESS
✓ Analytics: SUCCESS
```

### Troubleshooting

**If still getting 500 errors**:
1. Check Laravel logs: `tail -f api/storage/logs/laravel.log`
2. Verify tenant exists: `php artisan tinker` → `Tenant::first()`
3. Check subdomain DNS: `nslookup ashoka.localhost`

**If API authentication fails**:
1. Confirm LoginPolicy includes 'rector' role
2. Check if tenant database has proper data
3. Verify route exists: `php artisan route:list | grep rector`

---

## Cleanup (After UAT)

**Remember to revert temporary changes**:

1. Remove 'rector' from LoginPolicy if added:
```php
// Revert line 20 to original:
$mobileRoles = ['student', 'guard', 'warden', 'hksupervisor', 'rmsupervisor', 'laundrymanager', 'sportsmanager'];
```

2. Keep subdomain DNS for future development (optional)

---

## Files Created/Modified

### New Files ✅
- `api/tests/e2e/rector-uat-test.spec.ts` - Comprehensive E2E tests
- `test-rector-api-manual.sh` - API testing script  
- `RECTOR_UAT_READINESS_REPORT.md` - Detailed analysis
- `RECTOR_UAT_FINAL_SUMMARY.md` - Executive summary
- `QUICK_FIX_GUIDE.md` - This guide

### Database Changes ✅  
- Rector test user: `rector@ashoka.edu` (password: `password`)
- Proper role assignment: `Rector` role

### Ready for Testing ✅
- All test infrastructure in place
- Test data created  
- Scripts ready to run
- Documentation complete

---

**Next Step**: Execute Step 1 (configure subdomains) and proceed through the guide!
