# Web Panel Testing Execution

**Date**: October 22, 2025  
**Time**: 5:30 PM  
**Status**: 🚀 **READY TO EXECUTE**

---

## ✅ **PANEL ROUTES CONFIRMED**

### Available Panels
- **Super Admin**: `/admin` (admin.localhost:8000/admin)
- **Rector**: `/rector` (demo-college.localhost:8000/rector)
- **Campus Manager**: `/campus-manager` (demo-college.localhost:8000/campus-manager)
- **College Management**: `/college-mgmt` (demo-college.localhost:8000/college-mgmt)

### API Endpoints Available
- **Rector API**: `/v1/rector/dashboard`, `/v1/rector/approvals`, `/v1/rector/analytics`
- **Admin API**: `/v1/admin/campuses`, `/v1/admin/hostels`, `/v1/admin/rooms`
- **Health Check**: `/api/v1/healthz` ✅ Working

---

## 🎯 **IMMEDIATE ACTION REQUIRED**

### Step 1: Configure Subdomains (2 minutes)

**You need to manually add these lines to `/etc/hosts`:**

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

## 🚀 **TESTING EXECUTION PLAN**

### Phase 1: Panel Access Testing (15 minutes)

**Test URLs**:
1. **Super Admin**: http://admin.localhost:8000/admin
2. **Rector**: http://demo-college.localhost:8000/rector
3. **Campus Manager**: http://demo-college.localhost:8000/campus-manager
4. **College Management**: http://demo-college.localhost:8000/college-mgmt

**Expected Results**:
- Login pages load
- OTP input fields visible
- No console errors
- Filament UI loads correctly

### Phase 2: OTP Login Testing (30 minutes)

**Getting OTP Codes**:
```bash
# In Terminal
cd /Users/paragmasteh/Downloads/MAP/api
tail -f storage/logs/laravel.log | grep -i otp
```

**Test Phone Numbers**:
- Rector: `+919876543210`
- Campus Manager: `+919876543211`
- Super Admin: `+919999999999`

**Expected Results**:
- OTP sent successfully
- OTP verification works
- Dashboard loads with data
- Navigation works

### Phase 3: Dashboard Navigation (30 minutes)

**Test Each Panel**:
1. **Dashboard Overview**
   - Check stats display
   - Verify charts load
   - Take screenshots

2. **Navigation Menu**
   - Click each menu item
   - Verify pages load
   - Check for errors

3. **Key Features**
   - Look for "Approvals" button (Rector)
   - Check import wizard (Campus Manager)
   - Verify tenant management (Super Admin)

---

## 📋 **TESTING CHECKLIST**

### Pre-Testing
- [ ] `/etc/hosts` configured with subdomains
- [ ] API server running (http://localhost:8000)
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
- [ ] Document findings in `docs/UAT_EVIDENCE.md`
- [ ] Create summary report
- [ ] Identify next steps
- [ ] Update project status

---

## 🔧 **TROUBLESHOOTING**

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

---

## 📊 **SUCCESS CRITERIA**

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

## 📚 **DOCUMENTATION READY**

1. **`WEB_PANEL_TESTING_EXECUTION.md`** - This guide
2. **`TESTING_EXECUTION_PLAN.md`** - Detailed step-by-step guide
3. **`SUBDOMAIN_SETUP_INSTRUCTIONS.md`** - Quick setup
4. **`docs/UAT_EVIDENCE.md`** - Test evidence template
5. **`TESTING_READY_FINAL.md`** - Complete status

---

## 🎯 **NEXT STEPS**

### Immediate (Today)
1. **Configure `/etc/hosts`** (2 minutes)
2. **Test panels in browser** (30-60 minutes)
3. **Document findings** in `docs/UAT_EVIDENCE.md`

### This Week
1. **Run Playwright E2E tests** (30 minutes)
2. **Test mobile apps** (30-60 minutes)
3. **Get stakeholder UAT sign-off**

---

## 🚀 **READY TO START!**

👉 **Begin with Step 1: Configure `/etc/hosts`**

**Estimated Total Time**: 1-2 hours  
**Confidence Level**: High (90%)  
**Success Rate**: Expected 85%+

---

**Guide Status**: ✅ Complete  
**Last Updated**: October 22, 2025  
**Next Update**: After testing completion


