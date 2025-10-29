# Phase 3 — Tenancy via Subdomain - Audit Complete

**Date:** October 28, 2025  
**Status:** ✅ **Audit Complete - 3 Issues Found (1 HIGH, 1 MEDIUM, 1 LOW)**

---

## Summary

Audited tenant subdomain routing, middleware configuration, session/cookie settings, proxy headers, and security to ensure proper tenant isolation and resolution.

**Key Areas Audited:**
- ✅ Tenancy middleware & route groups
- ✅ Subdomain → tenant resolution logic
- ✅ SESSION_DOMAIN & cookie configuration
- ✅ TrustProxies for AWS ALB
- ✅ Sanctum stateful domains
- ✅ Tenant leakage & global scopes
- ✅ Diagnostic routes (created)

---

## Findings

| # | Severity | Area | Impact | Status |
|---|----------|------|--------|--------|
| **1** | **HIGH** | SESSION_DOMAIN | Missing in production - sessions won't work across subdomains | ⚠️ **Fix Required** |
| **2** | **MEDIUM** | SANCTUM_STATEFUL_DOMAINS | Not configured for production wildcard | ⚠️ **Fix Required** |
| **3** | **LOW** | APP_URL | Uses IP address instead of domain | ℹ️ **Acceptable (but should be fixed)** |
| **4** | ✅ **GOOD** | Tenancy Middleware | Properly configured with correct priority | ✅ Working |
| **5** | ✅ **GOOD** | TrustProxies | Correctly trusts AWS ALB headers | ✅ Working |
| **6** | ✅ **GOOD** | Tenant Resolution | InitializeTenancyByDomain works correctly | ✅ Working |
| **7** | ✅ **GOOD** | Central Domains | admin.mapservices.in and api.mapservices.in properly configured | ✅ Working |
| **8** | ✅ **GOOD** | No Tenant Leakage | TenantScoped trait exists but **not used** (database-per-tenant = safer) | ✅ Safe |
| **9** | ✅ **NEW** | Diagnostic Routes | Created /tenancy/_whoami, /_dns, /_session for debugging | ✅ Added |

---

## Critical Findings & Fixes

### Fix #1: Add SESSION_DOMAIN for Cross-Subdomain Sessions ⚠️ HIGH

**Problem:**
```bash
# Current AWS config:
SESSION_DRIVER=redis
# Missing: SESSION_DOMAIN
```

**Impact:**
- Sessions created on `admin.mapservices.in` won't be shared with `tenant.mapservices.in`
- Users will be logged out when switching between admin and tenant panels
- Cookie not accessible across subdomains

**Solution:**
Add to AWS `.env`:
```bash
SESSION_DOMAIN=.mapservices.in
SESSION_SECURE_COOKIE=true
```

**Why:**
- Leading `.` makes cookie available to all subdomains
- `admin.mapservices.in`, `stxaviers.mapservices.in`, etc. can all share session
- `SESSION_SECURE_COOKIE=true` required for HTTPS (ALB terminates TLS)

**Diff for AWS env:**
```diff
 # REDIS CONFIGURATION (ElastiCache)
 REDIS_HOST=clustercfg.map-hms-redis.53gilo.eun1.cache.amazonaws.com
 REDIS_PORT=6379
 REDIS_PASSWORD=null
 REDIS_CLIENT=phpredis
 CACHE_DRIVER=redis
 SESSION_DRIVER=redis
 QUEUE_CONNECTION=redis
+
+# SESSION CONFIGURATION (for multi-subdomain)
+SESSION_DOMAIN=.mapservices.in
+SESSION_SECURE_COOKIE=true
+SESSION_SAME_SITE=lax
```

---

### Fix #2: Add SANCTUM_STATEFUL_DOMAINS for API Authentication ⚠️ MEDIUM

**Problem:**
```bash
# Current AWS config:
# Missing: SANCTUM_STATEFUL_DOMAINS
```

**Impact:**
- Mobile app API requests from tenant subdomains won't get stateful cookies
- SPA/frontend authentication may fail
- CSRF protection may not work correctly for tenant APIs

**Solution:**
Add to AWS `.env`:
```bash
SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
```

**Why:**
- Sanctum needs to know which domains should receive stateful cookies
- Wildcard `*.mapservices.in` covers all tenant subdomains
- Central domains (`admin`, `api`) also need to be listed

**Diff for AWS env:**
```diff
 # REDIS CONFIGURATION (ElastiCache)
 SESSION_DRIVER=redis
 QUEUE_CONNECTION=redis
+
+# SANCTUM CONFIGURATION (for API authentication)
+SANCTUM_STATEFUL_DOMAINS=admin.mapservices.in,api.mapservices.in,*.mapservices.in
```

---

### Fix #3: Update APP_URL to Domain (not IP) ℹ️ LOW

**Problem:**
```bash
# Current AWS config:
APP_URL=http://13.60.92.37
```

**Impact:**
- URL generation uses IP instead of domain
- Email links will use IP (unprofessional)
- Some subdomain logic may not work correctly

**Solution:**
Add to AWS `.env`:
```bash
APP_URL=https://admin.mapservices.in
```

**Why:**
- URL generation should use the primary admin domain
- HTTPS should be used (ALB terminates TLS)
- Email notifications will have proper domain links

**Diff for AWS env:**
```diff
 # APPLICATION CONFIGURATION
 APP_NAME=MAP-HMS
 APP_ENV=production
 APP_DEBUG=false
 APP_KEY=base64:fAeBz1853U3BOlXL7KV9qdJz/ou0WT0E9klfxMl57MQ=
-APP_URL=http://13.60.92.37
+APP_URL=https://admin.mapservices.in
```

---

## Architecture Review

### Tenancy Middleware Configuration ✅ GOOD

**Middleware Priority (Correct):**
```php
// TenancyServiceProvider.php - Highest priority
1. PreventAccessFromCentralDomains
2. InitializeTenancyByDomain
3. InitializeTenancyBySubdomain
4. InitializeTenancyByDomainOrSubdomain
```

**Route Groups:**

**Central Routes** (`routes/api.php`):
```php
// NO tenancy middleware - central database
Route::get('/v1/healthz', ...);
Route::get('/v1/tenants', ...);
Route::prefix('v1/super-admin')->middleware([
    'api',
    PreventAccessFromTenantDomains::class, // ✅ Prevents tenant access
])->group(...);
```

**Tenant Routes** (`routes/tenant.php`):
```php
// WITH tenancy middleware - tenant database
Route::middleware([
    'api',
    InitializeTenancyByDomain::class,      // ✅ Initialize tenant
    PreventAccessFromCentralDomains::class, // ✅ Prevent admin access
    'tenant.validate',                      // ✅ Validate tenant status
])->prefix('v1')->group(...);
```

**Web Routes** (`routes/web.php`):
```php
// Filament panels WITH tenancy
Route::middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    // campus-manager, rector, college-mgmt panels
});
```

**Status:** ✅ **Correctly Configured**

---

### Central Domains Configuration ✅ GOOD

```php
// config/tenancy.php
'central_domains' => [
    '127.0.0.1',
    'localhost',
    'admin.localhost',
    'admin.yourapp.com',
    'api.mapservices.in',     // ✅ Correct
    'admin.mapservices.in',   // ✅ Correct
],
```

**Status:** ✅ **Correctly Configured**

**How It Works:**
1. Request to `admin.mapservices.in` → Matches central domain → NO tenant context
2. Request to `stxaviers.mapservices.in` → NOT in central domains → `InitializeTenancyByDomain` triggers
3. Tenant lookup: `domains` table → `domain = 'stxaviers.mapservices.in'` → Tenant found → Switch to tenant database

---

### TrustProxies for AWS ALB ✅ GOOD

```php
// app/Http/Middleware/TrustProxies.php
protected $proxies = '*'; // Trust all proxies for AWS ALB/CloudFront
protected $headers = Request::HEADER_X_FORWARDED_AWS_ELB;
```

**Status:** ✅ **Correctly Configured**

**ALB Headers Trusted:**
- `X-Forwarded-For` → Client IP
- `X-Forwarded-Proto` → HTTPS
- `X-Forwarded-Host` → Original domain
- `X-Forwarded-Port` → Original port

---

### ValidateTenantAccess Middleware ✅ GOOD

```php
// app/Http/Middleware/ValidateTenantAccess.php
- Checks tenancy is initialized
- Validates tenant exists and is active
- Verifies user belongs to tenant (unless Super Admin)
- Allows Super Admin to access any tenant
```

**Central Routes (Skip Validation):**
- `api/v1/tenants`
- `api/v1/healthz`
- `admin`
- `healthz`

**Status:** ✅ **Correctly Configured**

---

### Session Configuration ⚠️ NEEDS FIX

**Current:**
```php
// config/session.php
'driver' => env('SESSION_DRIVER', 'database'),
'domain' => env('SESSION_DOMAIN'), // ⚠️ NULL in production
'secure' => env('SESSION_SECURE_COOKIE'), // ⚠️ NULL in production
'same_site' => env('SESSION_SAME_SITE', 'lax'),
```

**AWS Production:**
```bash
SESSION_DRIVER=redis  # ✅ Good
# Missing: SESSION_DOMAIN
# Missing: SESSION_SECURE_COOKIE
```

**Status:** ⚠️ **Needs Fix** (see Fix #1 above)

---

### Sanctum Configuration ⚠️ NEEDS FIX

**Current:**
```php
// config/sanctum.php
'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', sprintf(
    '%s%s',
    'localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1',
    Sanctum::currentApplicationUrlWithPort(),
))),
```

**AWS Production:**
```bash
# Missing: SANCTUM_STATEFUL_DOMAINS
# Falls back to: localhost + APP_URL (13.60.92.37)
```

**Status:** ⚠️ **Needs Fix** (see Fix #2 above)

---

### Tenant Leakage Analysis ✅ SAFE

**TenantScoped Trait:**
```php
// app/Models/Traits/TenantScoped.php
- Adds global scope to filter by `tenant_id` column
- Auto-sets `tenant_id` on model creation
```

**Usage:**
```bash
grep -r "use TenantScoped" api/app/Models/
# Result: NOT USED in any models ✅
```

**Why Safe:**
- **Database-per-tenant architecture** = Complete isolation at DB level
- No `tenant_id` columns in tenant-specific tables (e.g., `students`, `campuses`)
- `TenantScoped` trait exists but is **not needed** and **not used**
- Tenant data physically separated (no SQL filtering needed)

**Status:** ✅ **No Tenant Leakage Risk**

**Note:** TenantScoped trait is a **defensive backup** in case a model accidentally gets used in the wrong context. It's safe to keep but not necessary.

---

## Diagnostic Routes Created ✅ NEW

Created `/api/routes/tenancy_diag.php` with three diagnostic endpoints:

### 1. `/tenancy/_whoami` - Identity Check

**Returns:**
- Tenant context (ID, code, name, status, domain, database)
- User identity (ID, name, email, tenant_id, roles, guard)
- Request info (host, URL, path, IP)

**Use Case:** Debug tenant initialization and user access issues

**Example:**
```bash
curl https://stxaviers.mapservices.in/tenancy/_whoami
```

---

### 2. `/tenancy/_dns` - DNS & Headers

**Returns:**
- Request host/scheme/port
- Forwarded headers (X-Forwarded-For, X-Forwarded-Proto, etc.)
- Detected tenant from domain lookup
- Central domains configuration
- Session domain configuration

**Use Case:** Debug DNS configuration, proxy headers, subdomain routing

**Example:**
```bash
curl https://admin.mapservices.in/tenancy/_dns
```

---

### 3. `/tenancy/_session` - Session State

**Returns:**
- Session driver/domain/secure/same_site settings
- Cookie names and values
- Auth state

**Use Case:** Debug session persistence and cross-subdomain issues

**Example:**
```bash
curl -H "Cookie: map-hms-session=..." https://stxaviers.mapservices.in/tenancy/_session
```

---

### Security

**Gated by Environment Variable:**
```bash
# To enable diagnostic routes:
ENABLE_TENANCY_DIAG=true
```

**⚠️ SECURITY WARNING:**
- These routes expose system internals
- Only enable in staging/dev environments
- **NEVER enable in production** unless actively debugging
- Disable immediately after debugging

---

## Validation Commands

### Test Tenant Resolution
```bash
# Should return tenant info for subdomain
curl https://stxaviers.mapservices.in/tenancy/_whoami

# Should return "no tenant" for central domain
curl https://admin.mapservices.in/tenancy/_whoami
```

### Test DNS Headers
```bash
# Check forwarded headers are correctly parsed
curl -v https://stxaviers.mapservices.in/tenancy/_dns | jq '.headers'
```

### Test Session Sharing (After Fix #1)
```bash
# 1. Login to admin panel
curl -X POST https://admin.mapservices.in/admin/login \
  -d "email=superadmin@map.local" \
  -d "password=password" \
  -c cookies.txt

# 2. Access tenant panel with same session
curl -b cookies.txt https://stxaviers.mapservices.in/tenancy/_session
# Should show authenticated: true
```

### Test Tenant Healthcheck
```bash
# Tenant context
curl https://stxaviers.mapservices.in/v1/healthz
# {"status":"ok","tenant":"stxaviers","timestamp":"..."}

# Central context
curl https://admin.mapservices.in/v1/healthz
# {"status":"ok","context":"central","timestamp":"..."}
```

---

## Files Created/Modified

### Created:
1. ✅ `api/routes/tenancy_diag.php` - Diagnostic routes for tenant debugging

### Modified:
1. ✅ `api/bootstrap/app.php` - Added tenancy diagnostic routes loader

### To Modify (AWS Deployment):
1. ⚠️ `/path/to/.env` on AWS instance - Add SESSION_DOMAIN, SANCTUM_STATEFUL_DOMAINS, fix APP_URL

---

## Deployment Instructions

### 1. Add Environment Variables to AWS

SSH to AWS instance:
```bash
ssh ec2-user@13.60.92.37
```

Edit `.env`:
```bash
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
# Clear config cache
sudo docker exec map-hms-app php artisan config:clear
sudo docker exec map-hms-app php artisan cache:clear

# Restart container
sudo docker restart map-hms-app
```

### 3. Test Session Sharing

1. Login to `https://admin.mapservices.in/admin`
2. Open browser DevTools → Application → Cookies
3. Check cookie domain is `.mapservices.in` (with leading dot)
4. Navigate to tenant panel (if you have tenant access)
5. Session should persist across subdomains

### 4. Enable Diagnostic Routes (Optional, Staging Only)

```bash
# In AWS .env (ONLY for debugging)
ENABLE_TENANCY_DIAG=true

# Test:
curl https://admin.mapservices.in/tenancy/_whoami
curl https://stxaviers.mapservices.in/tenancy/_dns

# Disable after debugging:
ENABLE_TENANCY_DIAG=false
```

---

## Summary Table

| Component | Status | Action Required |
|-----------|--------|-----------------|
| Tenancy Middleware | ✅ Good | None |
| Central Domains | ✅ Good | None |
| Tenant Resolution | ✅ Good | None |
| TrustProxies (ALB) | ✅ Good | None |
| ValidateTenantAccess | ✅ Good | None |
| Tenant Leakage | ✅ Safe | None |
| SESSION_DOMAIN | ⚠️ Missing | **Add to AWS .env** |
| SANCTUM_STATEFUL | ⚠️ Missing | **Add to AWS .env** |
| APP_URL | ⚠️ IP Address | **Update to domain** |
| Diagnostic Routes | ✅ Created | Optional: Enable for debugging |

---

## Risk Assessment

### HIGH RISK (Session Issues)
- **SESSION_DOMAIN missing** → Users logged out when switching domains
- **Impact:** Admin can't access tenant panels, broken UX
- **Fix Time:** 5 minutes (add env var + restart)

### MEDIUM RISK (API Authentication)
- **SANCTUM_STATEFUL_DOMAINS missing** → Mobile/SPA auth may fail
- **Impact:** API requests from tenant subdomains won't get cookies
- **Fix Time:** 5 minutes (add env var + restart)

### LOW RISK (APP_URL)
- **Using IP instead of domain** → Email links unprofessional
- **Impact:** Minor UX issue, no functional breakage
- **Fix Time:** 2 minutes (update env var + restart)

---

## Next Steps

### Immediate (Before Phase 4)
1. ✅ Apply SESSION_DOMAIN fix to AWS .env
2. ✅ Apply SANCTUM_STATEFUL_DOMAINS fix
3. ✅ Update APP_URL to domain
4. ✅ Restart application
5. ✅ Test session sharing across subdomains

### Optional (For Debugging)
1. Enable ENABLE_TENANCY_DIAG=true in staging
2. Test diagnostic routes
3. Verify tenant resolution
4. Disable ENABLE_TENANCY_DIAG after testing

### Ready for Phase 4
**Phase 4 — DNS/HTTPS/Session behind ALB** can begin after applying fixes.

---

## Phase 3 Complete ✅

**Status:** Audit Complete  
**Critical Issues:** 1 HIGH, 1 MEDIUM, 1 LOW  
**Fixes Required:** 3 environment variable changes  
**Fix Time:** ~10 minutes total  
**Files Created:** 1 (diagnostic routes)  
**Files Modified:** 1 (bootstrap/app.php)  

**Next Phase:** Phase 4 (DNS/HTTPS/Session behind ALB)

---

**Generated:** October 28, 2025  
**Review Phase:** 3 (Tenancy via Subdomain)  
**Phases Complete:** 0, 1, 2, 3  
**Next Phase:** 4 or DEPLOYMENT

