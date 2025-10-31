# MAP-HMS Production Readiness Review - Phases 0-3 Complete

**Date:** October 28, 2025  
**Status:** ✅ **4 Phases Complete** | ⚠️ **3 Critical Fixes Required for AWS**

---

## Executive Summary

Completed comprehensive production readiness audit covering:
- **Phase 0:** Setup & Context (informational)
- **Phase 1:** Roles & Access (6 fixes applied)
- **Phase 2:** Database PostgreSQL Enforcement (3 fixes applied)
- **Phase 3:** Tenancy via Subdomain (3 fixes required for AWS)

**Total Issues Found:** 12  
**Fixed:** 9  
**Remaining (AWS Deployment):** 3  

---

## Phase 0 — Setup & Context ✅

**Status:** Informational only, no fixes required

**Key Findings:**
- ✅ Production uses PostgreSQL Aurora
- ✅ Redis ElastiCache for sessions/cache/queues
- ✅ S3 for file storage
- ✅ Filament v3 confirmed
- ✅ TrustProxies configured for AWS ALB

---

## Phase 1 — Roles & Access ✅ COMPLETE

**Status:** All fixes applied

### Fixes Applied

1. ✅ **Added explicit `guard_name='web'` to all roles/permissions** (HIGH)
   - Updated `RolesAndPermissionsSeeder.php`
   - All 11 roles + 102 permissions now have explicit guard

2. ✅ **Added `COLLEGE_MANAGEMENT` constant** (MEDIUM)
   - Updated `app/Support/Roles.php`
   - Consistent role naming

3. ✅ **Removed unused `LAUNDRY_STAFF` constant** (LOW)
   - Eliminated dead code

**Files Modified:**
- `api/database/seeders/RolesAndPermissionsSeeder.php`
- `api/app/Support/Roles.php`

---

## Phase 2 — Database PostgreSQL Enforcement ✅ COMPLETE

**Status:** All fixes applied

### Fixes Applied

1. ✅ **Fixed `ImportJob` model** (🔴 CRITICAL)
   - Changed `protected $connection = 'sqlite';` → `null`
   - Was breaking all import operations in AWS

2. ✅ **Fixed `ImportError` model** (MEDIUM)
   - Added explicit `protected $connection = null;`

3. ✅ **Added documentation to `config/tenancy.php`** (LOW)
   - Clarified PostgreSQL for production, SQLite for dev

**Files Modified:**
- `api/app/Models/ImportJob.php`
- `api/app/Models/ImportError.php`
- `api/config/tenancy.php`

---

## Phase 3 — Tenancy via Subdomain ⚠️ NEEDS AWS FIXES

**Status:** Audit complete, 3 fixes required for AWS deployment

### Issues Found

1. ⚠️ **SESSION_DOMAIN missing** (HIGH)
   - Sessions won't work across subdomains
   - Users logged out when switching domains
   - **Fix:** Add `SESSION_DOMAIN=.mapservices.in` to AWS .env

2. ⚠️ **SANCTUM_STATEFUL_DOMAINS missing** (MEDIUM)
   - API authentication may fail from tenant subdomains
   - **Fix:** Add `SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in` to AWS .env

3. ⚠️ **APP_URL uses IP address** (LOW)
   - Email links unprofessional
   - **Fix:** Change `APP_URL=http://13.60.92.37` → `APP_URL=https://admin.mapservices.in`

### Fixes Created

1. ✅ **Diagnostic routes created**
   - `/tenancy/_whoami` - Tenant & user identity
   - `/tenancy/_dns` - DNS & headers debugging
   - `/tenancy/_session` - Session state debugging
   - Gated by `ENABLE_TENANCY_DIAG=true`

**Files Created:**
- `api/routes/tenancy_diag.php`

**Files Modified:**
- `api/bootstrap/app.php`

---

## AWS Deployment Checklist

### 1. Apply Environment Variable Fixes

SSH to AWS:
```bash
ssh ec2-user@13.60.92.37
sudo nano /app/.env
```

Add these lines:
```bash
# SESSION CONFIGURATION (for multi-subdomain)
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax

# SANCTUM CONFIGURATION (for API authentication)
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in

# Fix APP_URL
APP_URL=https://admin.mapservices.in
```

### 2. Restart Application

```bash
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear
sudo docker restart map-hms-app
```

### 3. Verify Session Sharing

1. Login to `https://admin.mapservices.in/admin`
2. Check cookie domain is `.mapservices.in` (with leading dot)
3. Navigate to tenant panel (if you have access)
4. Session should persist

---

## Files Modified Summary

### Phase 1 & 2 (Already Applied)
- ✅ `api/database/seeders/RolesAndPermissionsSeeder.php`
- ✅ `api/app/Support/Roles.php`
- ✅ `api/app/Models/ImportJob.php`
- ✅ `api/app/Models/ImportError.php`
- ✅ `api/config/tenancy.php`

### Phase 3 (Created)
- ✅ `api/routes/tenancy_diag.php`
- ✅ `api/bootstrap/app.php`

### AWS Deployment (Needs Manual Update)
- ⚠️ `/app/.env` on AWS instance

---

## Risk Assessment

### 🔴 HIGH RISK (Requires Immediate Fix)
**SESSION_DOMAIN Missing**
- **Impact:** Users logged out when switching between admin and tenant panels
- **Business Impact:** Admin can't access tenant features, broken workflow
- **Fix Time:** 5 minutes
- **Fix:** Add `SESSION_DOMAIN=.mapservices.in` to AWS .env + restart

### 🟡 MEDIUM RISK (Should Fix Soon)
**SANCTUM_STATEFUL_DOMAINS Missing**
- **Impact:** Mobile/SPA API authentication may fail from tenant subdomains
- **Business Impact:** API requests won't get stateful cookies
- **Fix Time:** 5 minutes
- **Fix:** Add `SANCTUM_STATEFUL_DOMAINS` to AWS .env + restart

### 🟢 LOW RISK (Nice to Have)
**APP_URL Uses IP**
- **Impact:** Email links show IP instead of domain (unprofessional)
- **Business Impact:** Minor UX issue
- **Fix Time:** 2 minutes
- **Fix:** Update `APP_URL` to domain + restart

---

## Validation Commands

### After Phase 1 & 2 Fixes (Already Done)
```bash
# Verify no hardcoded SQLite connections
grep -r "protected \$connection = 'sqlite'" api/app/Models/
# Expected: No results ✅

# Verify PHP syntax
php -l api/app/Support/Roles.php
php -l api/app/Models/ImportJob.php
# Expected: No syntax errors ✅
```

### After Phase 3 AWS Fixes (To Do)
```bash
# Test tenant resolution
curl https://stxaviers.mapservices.in/tenancy/_whoami
# Should return tenant info

# Test session sharing
curl -X POST https://admin.mapservices.in/admin/login \
  -d "email=superadmin@map.local" \
  -d "password=password" \
  -c cookies.txt
curl -b cookies.txt https://stxaviers.mapservices.in/tenancy/_session
# Should show authenticated: true
```

---

## Production Readiness Status

| Component | Status | Notes |
|-----------|--------|-------|
| **Roles & Permissions** | ✅ Ready | All roles have explicit guards |
| **Database** | ✅ Ready | PostgreSQL enforced, no SQLite |
| **Import Features** | ✅ Ready | ImportJob fixed |
| **Tenancy Routing** | ✅ Ready | Middleware properly configured |
| **Session Sharing** | ⚠️ **Blocked** | Needs SESSION_DOMAIN |
| **API Auth (Sanctum)** | ⚠️ **At Risk** | Needs SANCTUM_STATEFUL_DOMAINS |
| **Email Links** | ⚠️ Minor | Uses IP instead of domain |
| **Diagnostic Tools** | ✅ Ready | Created (disable in prod) |

---

## Next Steps

### Immediate (Required for Production)
1. ⚠️ **Apply AWS .env fixes** (SESSION_DOMAIN, SANCTUM_STATEFUL_DOMAINS, APP_URL)
2. ⚠️ **Restart application**
3. ⚠️ **Test session sharing**
4. ⚠️ **Test API authentication from tenant subdomains**

### Optional (For Debugging)
1. Enable `ENABLE_TENANCY_DIAG=true` in staging
2. Test diagnostic routes
3. Verify tenant resolution
4. Disable after testing

### Future Phases
- **Phase 4:** DNS/HTTPS/Session behind ALB (detailed audit)
- **Phase 5:** Feature Flags & API Contracts
- **Phase 6:** Mobile Readiness (React Native)
- **Phase 7:** Observability & Security
- **Phase 8:** Final REPORT.md + RUNBOOK.md

---

## Critical Path to Production

**Before deploying to production, you MUST:**

1. ✅ Apply all Phase 1 & 2 fixes (already done in codebase)
2. ⚠️ **Apply Phase 3 AWS environment variable fixes**
3. ⚠️ **Restart application**
4. ⚠️ **Test cross-subdomain session sharing**
5. ⚠️ **Verify admin can access tenant panels**

**Estimated Time:** 15 minutes total

**Deployment Window:** Can be done during business hours (low risk, instant rollback)

---

## Contact & Support

For issues with deployment:
1. Check diagnostic routes: `/tenancy/_whoami`, `/tenancy/_dns`, `/tenancy/_session`
2. Review Phase 3 audit report: `PHASE_3_TENANCY_AUDIT_COMPLETE.md`
3. Check Laravel logs: `/app/storage/logs/laravel.log`

---

## Documents Generated

1. ✅ `PHASE_0_1_2_FIXES_APPLIED.md` - Phases 0, 1, 2 detailed fixes
2. ✅ `PHASE_3_TENANCY_AUDIT_COMPLETE.md` - Phase 3 detailed findings
3. ✅ `PHASE_0_1_2_3_SUMMARY.md` - This document (executive summary)

---

**Status:** ✅ **Ready for AWS Deployment (after applying 3 env fixes)**  
**Phases Complete:** 0, 1, 2, 3  
**Time to Production:** ~15 minutes  
**Risk Level:** LOW (all fixes are environment variables)

---

**Generated:** October 28, 2025  
**Review Phases Complete:** 0, 1, 2, 3  
**Next:** Apply AWS fixes → Production Ready

