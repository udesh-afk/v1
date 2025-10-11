# Quick Start: Staff Assignment System

## 🚀 Getting Started (5 minutes)

### Step 1: Run Migration
```bash
cd api
php artisan migrate
```

### Step 2: Access Super Admin
```
URL: http://localhost:8000/admin
Navigate: Staff Management (in sidebar)
```

### Step 3: Assign Staff

**Create New Staff:**
1. Click "Create New Staff"
2. Fill: Name, Email, Phone, Tenant
3. Save

**Assign to Hostel:**
1. Find staff in list
2. Actions → "Assign"
3. Select:
   - Tenant (can change for cross-tenant)
   - Role (Warden, Campus Manager, etc.)
   - Hostel
   - Notes (optional)
4. Click "Assign & Notify Staff"

### Step 4: Test Mobile

**Staff WITH assignment:**
```
Login → ✅ Success
Profile → Shows "Assigned to: Boys Hostel A"
```

**Staff WITHOUT assignment:**
```
Login → ❌ Blocked
Error: "You are not assigned to any hostel..."
```

---

## 📋 Common Operations

### Reassign Staff
```
Actions → Reassign
- Change hostel ✓
- Change role ✓  
- Change tenant ✓ (cross-tenant)
```

### Revoke Assignment
```
Actions → Revoke Assignment
- Enter reason
- Staff blocked from mobile app
```

### View History
```
Actions → Assignment History
- See all assignments
- Revocation reasons
- Audit trail
```

---

## 🧪 Quick Test

### Test Assignment Flow
```bash
# 1. Create test staff
php artisan tinker
>>> $staff = User::factory()->create(['kind' => 'staff', 'tenant_id' => 1]);
>>> exit

# 2. Assign via UI
# (Use Super Admin panel)

# 3. Check assignment
php artisan tinker
>>> $assignment = DB::table('staff_assignments')
      ->where('user_id', $staff->id)
      ->whereNull('revoked_at')
      ->first();
>>> dd($assignment);
```

### Test API Response
```bash
# Get staff token first, then:
curl -H "Authorization: Bearer TOKEN" \
     http://localhost:8000/api/v1/auth/me
     
# Should include:
# "staff_assignment": {
#   "hostel_id": "5",
#   "hostel_name": "Boys Hostel A",
#   "assignment_status": "active"
# }
```

---

## ✅ Verification

**Backend Working:**
- [ ] Migration ran successfully
- [ ] Staff Management visible in Super Admin
- [ ] Can create staff
- [ ] Can assign to hostel
- [ ] Can reassign
- [ ] Can revoke

**Mobile Working:**
- [ ] Assigned staff can login
- [ ] Unassigned staff blocked
- [ ] Error message clear

**API Working:**
- [ ] `/auth/me` returns assignment
- [ ] Status correct (active/unassigned)

---

## 📚 Full Documentation

- **Complete Guide:** `STAFF_ASSIGNMENT_IMPLEMENTATION.md`
- **Summary:** `IMPLEMENTATION_COMPLETE.md`
- **Tests:** `api/tests/Feature/StaffAssignmentTest.php`
- **PRD (updated):** `prd_v_1_1.md` (section 3.4)

---

## 🆘 Quick Help

**Migration error?**
```bash
php artisan migrate:fresh  # If dev environment
```

**Staff Management not showing?**
```bash
php artisan cache:clear
php artisan config:clear
```

**Tests failing?**
```bash
php artisan test --filter StaffAssignmentTest
```

**Mobile app not blocking?**
- Rebuild app
- Clear cache
- Check API response includes `staff_assignment`

---

**Ready to use!** 🎉


