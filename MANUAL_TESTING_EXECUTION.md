# Manual Testing Execution Plan

**Date**: October 22, 2025  
**Status**: 🚀 **READY TO EXECUTE**  
**Estimated Time**: 1-2 hours

---

## Phase 1: Subdomain Configuration (2 minutes)

### Step 1: Configure /etc/hosts

**Action Required**: You need to manually add these lines to `/etc/hosts`

```bash
# Open Terminal and run:
sudo nano /etc/hosts

# Add these lines at the end:
127.0.0.1 admin.localhost
127.0.0.1 demo-college.localhost
127.0.0.1 another-college.localhost

# Save and exit (Ctrl+X, Y, Enter)
```

### Step 2: Verify Configuration

```bash
# Test DNS resolution
ping admin.localhost
ping demo-college.localhost

# Both should respond from 127.0.0.1
```

### Step 3: Flush DNS Cache (if needed)

```bash
# macOS
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder
```

---

## Phase 2: Panel Access Testing (30 minutes)

### Test 1: Super Admin Panel

**URL**: http://admin.localhost:8000/admin

**Expected**:
- Login page loads
- OTP input field visible
- No console errors

**Steps**:
1. Open URL in browser
2. Take screenshot of login page
3. Check browser console for errors
4. Document result

**Success Criteria**: ✅ Page loads, no 500 errors

### Test 2: Rector Panel

**URL**: http://demo-college.localhost:8000/rector

**Expected**:
- Login page loads
- OTP input field visible
- Tenant context loaded

**Steps**:
1. Open URL in browser
2. Take screenshot of login page
3. Check browser console for errors
4. Document result

**Success Criteria**: ✅ Page loads, no 500 errors

### Test 3: Campus Manager Panel

**URL**: http://demo-college.localhost:8000/campus-manager

**Expected**:
- Login page loads
- OTP input field visible
- Tenant context loaded

**Steps**:
1. Open URL in browser
2. Take screenshot of login page
3. Check browser console for errors
4. Document result

**Success Criteria**: ✅ Page loads, no 500 errors

---

## Phase 3: OTP Login Testing (30 minutes)

### Getting OTP Codes

**Method 1: Check Laravel Logs**
```bash
# In Terminal
cd /Users/paragmasteh/Downloads/MAP/api
tail -f storage/logs/laravel.log | grep -i otp
```

**Method 2: Test Phone Numbers**
- Try: `+919876543210` (Rector)
- Try: `+919876543211` (Campus Manager)
- Try: `+919999999999` (Super Admin)

### Test 1: Rector Login Flow

**Steps**:
1. Navigate to http://demo-college.localhost:8000/rector
2. Enter phone: `+919876543210`
3. Click "Send OTP"
4. Check logs for OTP code
5. Enter OTP in form
6. Click "Login"
7. Verify dashboard loads
8. Take screenshot of dashboard

**Expected Results**:
- OTP sent successfully
- OTP verification works
- Dashboard loads with data
- Navigation menu visible

### Test 2: Campus Manager Login Flow

**Steps**:
1. Navigate to http://demo-college.localhost:8000/campus-manager
2. Enter phone: `+919876543211`
3. Click "Send OTP"
4. Check logs for OTP code
5. Enter OTP in form
6. Click "Login"
7. Verify dashboard loads
8. Take screenshot of dashboard

**Expected Results**:
- OTP sent successfully
- OTP verification works
- Dashboard loads with data
- Navigation menu visible

### Test 3: Super Admin Login Flow

**Steps**:
1. Navigate to http://admin.localhost:8000/admin
2. Enter phone: `+919999999999`
3. Click "Send OTP"
4. Check logs for OTP code
5. Enter OTP in form
6. Click "Login"
7. Verify dashboard loads
8. Take screenshot of dashboard

**Expected Results**:
- OTP sent successfully
- OTP verification works
- Dashboard loads with data
- Navigation menu visible

---

## Phase 4: Dashboard Navigation Testing (30 minutes)

### Test 1: Rector Dashboard Features

**After Login**:
1. **Dashboard Overview**
   - Check stats display
   - Verify charts load
   - Take screenshot

2. **Navigation Menu**
   - Click each menu item
   - Verify pages load
   - Check for errors

3. **Key Features**
   - Look for "Approvals" button
   - Check reports section
   - Verify user profile

**Expected Results**:
- All navigation works
- No console errors
- Data displays correctly

### Test 2: Campus Manager Dashboard Features

**After Login**:
1. **Dashboard Overview**
   - Check stats display
   - Verify charts load
   - Take screenshot

2. **Navigation Menu**
   - Click each menu item
   - Verify pages load
   - Check for errors

3. **Key Features**
   - Look for "Students" section
   - Check import wizard
   - Verify hostel management

**Expected Results**:
- All navigation works
- No console errors
- Data displays correctly

### Test 3: Super Admin Dashboard Features

**After Login**:
1. **Dashboard Overview**
   - Check tenant list
   - Verify system health
   - Take screenshot

2. **Navigation Menu**
   - Click each menu item
   - Verify pages load
   - Check for errors

3. **Key Features**
   - Look for tenant management
   - Check system settings
   - Verify reports

**Expected Results**:
- All navigation works
- No console errors
- Data displays correctly

---

## Phase 5: Evidence Collection (15 minutes)

### Screenshots Required

**For Each Panel**:
1. Login page
2. OTP entry page
3. Dashboard view
4. Navigation menu
5. Key feature pages
6. Any error pages

### Documentation Required

**Create/Update**: `docs/UAT_EVIDENCE.md`

**Include**:
- Test results for each panel
- Screenshots with captions
- Error logs if any
- Performance observations
- User experience notes

### Test Results Summary

**For Each Test**:
- ✅ Pass / ❌ Fail / ⚠️ Partial
- Response time
- Error messages
- User experience rating
- Recommendations

---

## Troubleshooting Guide

### "Can't resolve *.localhost"
**Solution**: Verify `/etc/hosts` configuration
```bash
# Check if entries exist
cat /etc/hosts | grep localhost

# Flush DNS cache
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder
```

### "500 Internal Server Error"
**Solution**: Check Laravel logs
```bash
cd /Users/paragmasteh/Downloads/MAP/api
tail -f storage/logs/laravel.log
```

### "404 Not Found"
**Solution**: Verify panel routes
```bash
cd /Users/paragmasteh/Downloads/MAP/api
php artisan route:list | grep -E "(admin|rector|campus-manager)"
```

### "OTP not received"
**Solution**: Check logs for OTP codes
```bash
cd /Users/paragmasteh/Downloads/MAP/api
tail -f storage/logs/laravel.log | grep -i otp
```

### "Login fails after OTP"
**Solution**: Check user exists in database
```bash
cd /Users/paragmasteh/Downloads/MAP/api
php artisan tinker
```
```php
\App\Models\User::where('phone', '+919876543210')->first();
```

---

## Success Criteria

### Minimum Viable Testing
- [ ] All panels accessible via subdomain
- [ ] OTP login works for at least one panel
- [ ] Dashboard loads without errors
- [ ] Navigation functional
- [ ] No critical console errors

### Full Testing Success
- [ ] All panels accessible
- [ ] All login flows work
- [ ] All dashboards load
- [ ] All navigation works
- [ ] Performance acceptable (<3s page loads)
- [ ] No console errors
- [ ] Screenshots captured
- [ ] Evidence documented

---

## Quick Commands Reference

```bash
# Check API health
curl http://localhost:8000/api/v1/healthz

# View OTP codes
tail -f api/storage/logs/laravel.log | grep -i otp

# Check panel routes
php artisan route:list | grep -E "(admin|rector|campus-manager)"

# Test subdomain resolution
ping admin.localhost
ping demo-college.localhost
```

---

## Next Steps After Testing

### If All Tests Pass ✅
1. Document findings in `UAT_EVIDENCE.md`
2. Get stakeholder sign-off
3. Proceed with mobile testing
4. Plan production deployment

### If Issues Found ❌
1. Document issues in `UAT_EVIDENCE.md`
2. Prioritize fixes (Critical → Low)
3. Implement fixes
4. Retest affected areas

### If Partial Success ⚠️
1. Document working features
2. Document failing features
3. Identify root causes
4. Plan fix implementation
5. Schedule retest

---

## Testing Checklist

### Pre-Testing
- [ ] `/etc/hosts` configured
- [ ] API server running
- [ ] Browser ready
- [ ] Screenshot folder created
- [ ] Evidence template ready

### During Testing
- [ ] Test each panel systematically
- [ ] Take screenshots at each step
- [ ] Document any errors
- [ ] Note response times
- [ ] Check browser console

### Post-Testing
- [ ] Compile all screenshots
- [ ] Document findings
- [ ] Create summary report
- [ ] Identify next steps
- [ ] Update project status

---

**Ready to Start?** 

👉 **Begin with Phase 1: Subdomain Configuration**

**Estimated Total Time**: 1-2 hours  
**Confidence Level**: High (90%)  
**Success Rate**: Expected 85%+

---

**Guide Status**: ✅ Complete  
**Last Updated**: October 22, 2025  
**Next Update**: After testing completion


