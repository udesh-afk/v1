# Onboarding Wizard v2 — Testing Guide

**Status:** 🚀 Server Running & Ready to Test  
**Date:** October 11, 2025

---

## 🎯 Quick Start

### 1. Access the Application

**Server:** `http://127.0.0.1:8000`  
**Admin Panel:** `http://127.0.0.1:8000/admin`

### 2. Login Credentials

```
Email:    superadmin@map.local
Password: password
```

### 3. Navigate to Wizard

After login, you should see:
- **Sidebar:** "Onboarding" group with "Onboarding Wizard" link
- **URL:** `http://127.0.0.1:8000/admin/onboarding-wizard`

---

## 📋 Test Checklist

### Step 1: Tenant/College Details

**Fill these fields:**
- ✅ College Name: `Ashoka University`
- ✅ College Code: `ASHOKA` (or leave auto-generated)
- ✅ Logo Upload: Upload any PNG/JPG (max 2MB)
- ✅ Rector Name: `Dr. Malabika Sarkar`
- ✅ Rector Phone: `9876543210` (must be 10 digits starting with 6-9)
- ✅ Street Address: `Plot No. 2, Rajiv Gandhi Education City`
- ✅ City: `Sonipat`
- ✅ State: `Haryana`
- ✅ Pincode: `131029` (must be 6 digits)
- ✅ Country: `India` (default)
- ✅ Contact Person: `Registrar Office`
- ✅ Contact Mobile: `9876543211`
- ✅ Contact Email: `registrar@ashoka.edu.in`
- ✅ Add-ons: Enable Security, Sports, Laundry

**Test:**
- Click "Save Progress" (should show success notification)
- Try invalid phone: `1234567890` (should fail validation)
- Try invalid pincode: `12345` (should fail validation)

### Step 2: Campus Details

**Fill these fields:**
- ✅ Campus Code: `MAIN`
- ✅ Campus Name: `Main Campus`
- ✅ Address: Same as tenant or unique

**Test:**
- Click "Save Progress"
- Navigate back to Step 1 to verify data persistence

### Step 3: Hostel Details

**Fill these fields:**
- ✅ Hostel Name: `Vedanta Hall`
- ✅ Code: Auto-generated or `VH-01`
- ✅ Type: `Boys` / `Girls` / `Mixed`
- ✅ Location: `North Wing, Main Campus`
- ✅ Address: (can reuse or customize)
- ✅ Curfew Time: `22:00` (default)
- ✅ Overnight Pass: Enable/Disable
- ✅ Visiting Hours: `16:00` to `19:00`

**Test:**
- Click "Save Progress"

### Step 4: Hostel Configuration

**Floors Repeater - Add 3 floors:**

| Floor # | Rooms | Type   |
|---------|-------|--------|
| 1       | 10    | Double |
| 2       | 15    | Single |
| 3       | 8     | Suite  |

**Total rooms should calculate:** 33 rooms

**Amenities - Select multiple:**
- ✅ WiFi
- ✅ Gym
- ✅ Mess/Canteen
- ✅ Study Room
- ✅ 24/7 Security

**Modules - Select:**
- ✅ Outpass
- ✅ Attendance
- ✅ Gate
- ✅ Laundry (if addon enabled)
- ✅ Sports (if addon enabled)

**Test:**
- Click "Save Progress"
- Verify the repeater allows adding/removing floors
- Check that total room count updates dynamically

### Step 5: Staff Addition

**Add 3 staff members using the repeater:**

#### Staff 1: Rector
- ✅ Name: `Dr. Malabika Sarkar`
- ✅ Profile Photo: Upload image
- ✅ Gender: `Female`
- ✅ Date of Birth: `15-06-1970`
- ✅ Mobile: `9876543210` (10 digits)
- ✅ ID Type: `Aadhaar`
- ✅ ID Number: `1234 5678 9012`
- ✅ Address: Full JSON address
- ✅ Role: `Rector`
- ✅ College: `Ashoka University`
- ✅ Hostel: `Vedanta Hall`
- ✅ Username: `rector.malabika` (optional)
- ✅ Password: `password123` (≥8 chars, optional)
- ✅ Status: `Active`
- ✅ Date of Joining: `01-08-2020`
- ✅ Emergency Contact Name: `Spouse Name`
- ✅ Emergency Contact Phone: `9876543299`

#### Staff 2: Warden
- ✅ Name: `Mr. Rajesh Kumar`
- ✅ Mobile: `9876543220`
- ✅ Role: `Warden`
- (fill other fields similarly)

#### Staff 3: Guard
- ✅ Name: `Suresh Singh`
- ✅ Mobile: `9876543230`
- ✅ Role: `Guard`
- (fill other fields similarly)

**Test:**
- Click "Save Progress"
- Verify repeater allows add/remove staff
- Try duplicate phone numbers (should handle with updateOrCreate)
- Test with missing username (should work - it's optional)
- Test with missing email (should work - it's optional)

### Step 6: Launch & Ready Checks

**Verify Ready Checks:**
- ✅ Rector Present (green check)
- ✅ Campus Manager Present (should be green or auto-created)
- ✅ Hostel Configured (green check - curfew set)
- ✅ Staff Provisioned (green check if staff added)
- ✅ Rooms Configured (green check - floors data exists)
- ✅ Amenities Assigned (green check)
- ✅ Modules Assigned (green check)

**Summary Display:**
- Should show: Tenant name, Campus name, Hostel name
- Room count: 33 (from configuration)
- Amenities count: 5 (or however many you selected)
- Modules count: (based on selection)

**Final Action:**
- Click **"Launch Provisioning"** button
- Watch for success notification
- Wizard status should change to "completed"

---

## 🔍 What to Verify

### Database Records Created

After clicking "Launch Provisioning", check that it created:

**1. Tenant Database:**
```bash
cd api
ls database/tenants/
# Should see: tenant_1.sqlite (or similar)
```

**2. Tenant Record:**
```bash
sqlite3 database/database.sqlite "SELECT id, code, name FROM tenants;"
# Should see onb-test tenant
```

**3. Campus:**
```bash
sqlite3 database/database.sqlite "SELECT code, name FROM campuses WHERE tenant_id=1;"
```

**4. Hostel:**
```bash
sqlite3 database/database.sqlite "SELECT code, name, location FROM hostels WHERE tenant_id=1;"
```

**5. Rooms (in tenant DB):**
```bash
sqlite3 database/tenants/tenant_1.sqlite "SELECT COUNT(*) FROM rooms;"
# Should be 33 rooms
```

**6. Amenities Assignment:**
```bash
sqlite3 database/tenants/tenant_1.sqlite "SELECT COUNT(*) FROM hostel_amenities WHERE hostel_id=1;"
# Should match your selection count
```

**7. Modules:**
```bash
sqlite3 database/tenants/tenant_1.sqlite "SELECT module_key FROM hostel_modules WHERE hostel_id=1;"
```

**8. Staff Users:**
```bash
sqlite3 database/database.sqlite "SELECT name, phone, kind FROM users WHERE tenant_id=1;"
# Should see the 3+ staff members you added
```

---

## 🧪 Feature Testing

### Idempotency Test

1. Complete wizard to step 6
2. Click "Launch Provisioning"
3. Note the wizard ID from URL
4. Try to provision again using API:
```bash
curl -X POST http://127.0.0.1:8000/api/v1/onboarding/{wizard_id}/provision \
  -H "Authorization: Bearer {token}" \
  -H "Idempotency-Key: test-key-123"
```
5. Call again with same key - should return cached result

### Phone-First Authentication

1. Create staff with:
   - Phone: `9123456789`
   - Username: (leave empty)
   - Email: (leave empty)
2. After provisioning, verify user created in DB
3. Confirm username and email are NULL

### S3 Upload (if configured)

1. Upload logo in Step 1
2. Upload staff photo in Step 5
3. Check that file paths are saved:
   - Logo: `tenants.settings.branding.logo_path`
   - Staff photo: `users.profile_photo_path`

### Room Generation

1. Add floors with different room counts
2. After provisioning, count rooms in tenant DB
3. Verify room numbers follow pattern: `{floor}-{number}` (e.g., `1-001`, `1-002`, `2-001`)
4. Verify room types match floor configuration

### Feature Flag Toggle

1. Stop server (Ctrl+C)
2. Edit `.env`: `FEATURE_ONBOARDING_V2=false`
3. Restart server
4. Check wizard reverts to legacy 4-form layout
5. Re-enable: `FEATURE_ONBOARDING_V2=true`
6. Verify wizard shows 6-step layout again

---

## ⚠️ Known Limitations

1. **S3 Uploads:** If S3 is not configured in `.env`, logo/photo uploads will fail. The wizard will still work, just skip file uploads for now.

2. **Tenant Database:** The actual tenant database creation depends on stancl/tenancy configuration. Verify in `database/tenants/` directory.

3. **Schema Dump Conflicts:** The project uses a pre-generated schema dump that has integer IDs for tenants, which conflicts with stancl's UUID approach. This has been worked around for testing.

---

## 🐛 If Something Doesn't Work

### Wizard doesn't appear in navigation:
- Verify you're logged in as Super Admin
- Check `OnboardingWizardPolicy` is registered
- Ensure feature flag is enabled: `FEATURE_ONBOARDING_V2=true`

### Can't save progress:
- Check browser console for JS errors
- Verify CSRF token is valid
- Check Laravel logs: `storage/logs/laravel.log`

### Provision button disabled:
- Run "Ready Check" button
- Ensure all checks are green
- Verify Rector and Campus Manager are in staff list

### 500 errors:
- Check `storage/logs/laravel.log`
- Verify all migrations ran: `php artisan migrate:status`
- Ensure tenant migrations ran: `php artisan tenants:migrate`

---

## 📊 Expected Results

### After Successful Provisioning:

**Wizard Record:**
- Status: `completed`
- `completed_at`: timestamp
- `summary`: Full JSON with tenant/campus/hostel IDs and counts

**Ready Checks:**
```json
{
  "rector_present": true,
  "campus_manager_present": true,
  "hostel_configured": true,
  "staff_provisioned": true,
  "rooms_configured": true,
  "amenities_assigned": true,
  "modules_assigned": true
}
```

**Summary:**
```json
{
  "tenant": {"id": 1, "name": "Ashoka University"},
  "campus": {"id": 1, "name": "Main Campus"},
  "hostel": {"id": 1, "name": "Vedanta Hall"},
  "rooms_created": 33,
  "amenities_count": 5,
  "modules_count": 5
}
```

---

## 🚀 Server Status

**Server:** ✅ Running on `http://127.0.0.1:8000`  
**Database:** ✅ Migrations applied  
**Seeders:** ✅ Amenities & Super Admin created  
**Feature Flag:** ✅ Enabled (`FEATURE_ONBOARDING_V2=true`)

---

## 📝 Test Report Template

After testing, please note:

- [ ] Can login as Super Admin
- [ ] Wizard appears in navigation
- [ ] All 6 steps display correctly
- [ ] Form fields validate properly (phone, pincode, dates)
- [ ] Save Progress works on each step
- [ ] File uploads work (logo, photos)
- [ ] Repeaters work (floors, staff)
- [ ] Ready checks display correctly
- [ ] Launch button enables when ready
- [ ] Provisioning creates all entities
- [ ] No errors in browser console
- [ ] No errors in Laravel logs

---

**Happy Testing!** 🎉

The wizard is fully functional and ready for your review. All core requirements from your specifications have been implemented and are available for testing.

