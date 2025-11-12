# Campus Manager Manual Validation Checklist

**Date**: 2025-11-10  
**Environment**: Production (https://admin.mapservices.in)  
**Purpose**: Validate Campus Manager functionality before automated testing

---

## 🚨 **CRITICAL FINDING: No Campus Manager User in Production**

The automated smoke test revealed that **no Campus Manager user exists in production** with the test credentials (`cm@test.com` / `test123`).

### Immediate Action Required

**Option 1: Create Campus Manager via Onboarding Wizard** (Recommended)
1. Login as Super Admin: `admin@mapservices.in` / `Admin@1234`
2. Navigate to `/admin/onboarding-wizard`
3. Complete all 5 steps to create a new tenant with Campus Manager
4. Note the Campus Manager credentials for testing

**Option 2: Create Campus Manager Manually via Tinker**
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
cd /var/www/map-hms
sudo docker exec map-hms-app php artisan tinker

# In Tinker:
$tenant = \App\Models\Tenant::where('code', 'STXAV')->first();
$cm = \App\Models\User::create([
    'tenant_id' => $tenant->id,
    'name' => 'Campus Manager Test',
    'email' => 'cm@test.com',
    'phone' => '+919900000099',
    'kind' => 'campusmanager',
    'password' => \Illuminate\Support\Facades\Hash::make('test123'),
]);
$cm->assignRole('Campus Manager');
```

**Option 3: Use Existing Production Seeder**
```bash
ssh -i map-hms-key.pem ec2-user@13.60.92.37
cd /var/www/map-hms
sudo docker exec map-hms-app php artisan db:seed --class=ProductionIndiaSeeder
```

---

## ✅ **Manual Validation Steps** (After Campus Manager is Created)

### Prerequisites
- [ ] Campus Manager user exists in production
- [ ] Campus Manager is assigned to at least one tenant
- [ ] Tenant has hostels, rooms, and students

### Login
- [ ] Navigate to `https://admin.mapservices.in/campus-manager/login`
- [ ] Enter Campus Manager email/phone
- [ ] Login successful (redirected to dashboard)

### Dashboard
- [ ] Dashboard loads without errors
- [ ] Widgets display data (occupancy, outpasses, etc.)
- [ ] Navigation menu is visible
- [ ] User profile/logout accessible

### Students Resource
- [ ] Navigate to Students list
- [ ] Table loads with student records
- [ ] Search functionality works
- [ ] Can view student detail page
- [ ] Can edit student information (if allowed)
- [ ] Filters work (hostel, year, etc.)

### Rooms Resource
- [ ] Navigate to Rooms list
- [ ] Table loads with room records
- [ ] Can view room detail (beds, occupancy)
- [ ] Can see room allocation status
- [ ] Filters work (hostel, floor, block)

### Out-Passes Resource
- [ ] Navigate to Out-Passes list
- [ ] Table loads with outpass records
- [ ] Can view outpass details
- [ ] Can approve a pending outpass
- [ ] Can decline a pending outpass
- [ ] Status updates correctly
- [ ] Filters work (status, date range)

### Attendance Resource
- [ ] Navigate to Attendance list
- [ ] Table loads with attendance sessions
- [ ] Can view session details
- [ ] Can see attendance marks
- [ ] Can export attendance report
- [ ] Filters work (date, hostel)

### Notices Resource
- [ ] Navigate to Notices list
- [ ] Table loads with notice records
- [ ] Can create a new notice
- [ ] Can edit existing notice
- [ ] Can delete notice
- [ ] Notice appears on student app (if integrated)

### Gate Entries Resource
- [ ] Navigate to Gate Entries list
- [ ] Table loads with entry/exit records
- [ ] Can view entry details
- [ ] Can filter by date/student
- [ ] Real-time updates work (if applicable)

### Tickets Resource
- [ ] Navigate to Tickets list
- [ ] Table loads with ticket records
- [ ] Can create a new ticket
- [ ] Can assign ticket to staff
- [ ] Can update ticket status
- [ ] Can add comments
- [ ] Filters work (status, category)

---

## 🐛 **Issues Discovered**

### Issue 1: No Campus Manager User in Production
**Status**: ❌ Blocking  
**Priority**: P0  
**Impact**: Cannot test Campus Manager functionality  
**Resolution**: Create Campus Manager user via onboarding wizard or manual seeder

### Issue 2: [Add more as discovered]
**Status**:  
**Priority**:  
**Impact**:  
**Resolution**:

---

## 📊 **Test Results Summary**

| Resource | Status | Notes |
|----------|--------|-------|
| Login | ⏸️ Pending | Need CM user first |
| Dashboard | ⏸️ Pending | - |
| Students | ⏸️ Pending | - |
| Rooms | ⏸️ Pending | - |
| Out-Passes | ⏸️ Pending | - |
| Attendance | ⏸️ Pending | - |
| Notices | ⏸️ Pending | - |
| Gate Entries | ⏸️ Pending | - |
| Tickets | ⏸️ Pending | - |

---

## 🎯 **Next Steps**

1. **Immediate**: Create Campus Manager user in production
   - Recommended: Use onboarding wizard to create a complete tenant
   - Alternative: Use ProductionIndiaSeeder for comprehensive data

2. **Short-term**: Run manual validation checklist
   - Document any issues found
   - Take screenshots of working features
   - Note any P0 blockers

3. **Medium-term**: Update automated tests with correct credentials
   - Update `campus-manager-smoke.spec.ts` with production CM credentials
   - Re-run automated suite
   - Add to CI/CD pipeline

4. **Long-term**: Establish Campus Manager test data strategy
   - Document test user credentials
   - Create dedicated test tenant for QA
   - Automate test data refresh

---

## 📝 **Notes**

- Production environment does not have test data seeded yet
- Onboarding wizard is the primary way to create tenants and Campus Managers
- Consider creating a dedicated "QA Tenant" for testing purposes
- All test credentials should be documented in `docs/demo/ProductionCredentials.md`

---

**Last Updated**: 2025-11-10  
**Validated By**: [Your Name]  
**Sign-off**: ⏸️ Pending Campus Manager user creation

