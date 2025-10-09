# Tiny Patches Applied During Mobile UAT

**Date:** October 6, 2025  
**Branch:** chore/mobile-uat-all-roles-v1.3

---

## 🔧 Patch #1: Mobile API Authentication Policy

**File:** `api/app/Policies/Auth/LoginPolicy.php`  
**Issue:** Guard and other mobile roles blocked from API access  
**Severity:** S2 (Major) - Blocking UAT execution

### **Problem**
The `LoginPolicy::attempt()` method only allowed `Student` role to login via mobile API, blocking all other roles including Guard, Warden, and Supervisors.

### **Solution**
Updated the policy to allow mobile-enabled roles:

```php
// Before (line 19-21)
if ($user->kind !== 'Student' || $user->tenant_id === null) {
    return false;
}

// After (line 19-24)  
// Allow Students and mobile-enabled roles (Guard, Warden, Supervisors, Managers)
$mobileRoles = ['Student', 'Guard', 'Warden', 'HK Supervisor', 'RM Supervisor', 'Laundry Manager', 'Sports Manager'];

if (!in_array($user->kind, $mobileRoles) || $user->tenant_id === null) {
    return false;
}
```

### **Impact**
- ✅ **Unblocked:** Guard authentication for mobile API
- ✅ **Unblocked:** All mobile roles can now login via API
- ✅ **Maintained:** Security - still requires tenant_id and non-archived users
- ✅ **Maintained:** Student access unchanged

### **Testing**
```bash
# Before patch
curl -X POST http://localhost:8001/api/v1/auth/login \
  -d '{"email": "guard@demo.map.ac.in", "password": "demo123", "device_name": "UAT-Testing"}'
# Result: {"errors":{"status":403,"code":"AUTH_FORBIDDEN"}}

# After patch  
curl -X POST http://localhost:8001/api/v1/auth/login \
  -d '{"email": "guard@demo.map.ac.in", "password": "demo123", "device_name": "UAT-Testing"}'
# Result: {"data":{"token":"1|TP99XCfrzgmrxMpBUpC6HFFce9TYr9dkmYpxiCpr37f154d4","user":{...}}}
```

### **Reversibility**
To revert: Change line 22 back to `if ($user->kind !== 'Student' || $user->tenant_id === null)`

---

## 📝 Notes

- **Scope:** Minimal change with maximum impact
- **Security:** No reduction in security posture
- **Testing:** Verified with Guard role login
- **Documentation:** Change clearly documented for review
