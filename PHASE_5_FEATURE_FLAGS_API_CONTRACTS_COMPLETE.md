# Phase 5 — Feature Flags & API Contracts - Audit Complete

**Date:** October 28, 2025  
**Status:** ✅ **Audit Complete - 3 Issues Found (2 MEDIUM, 1 LOW)**

---

## Summary

Audited feature flag system, API response envelope structure, legacy endpoint handling, and API contracts against UAT requirements.

**Key Areas Audited:**
- ✅ config/features.php configuration
- ✅ FeatureFlagsService (tenant-aware caching)
- ✅ Feature support class
- ✅ API response envelope structure ({ data: ... })
- ✅ Legacy endpoint 410 Gone handling
- ✅ Mobile feature flags synchronization
- ✅ tenant_settings table for per-tenant overrides

---

## Findings

| # | Severity | Area | Impact | Status |
|---|----------|------|--------|--------|
| **1** | **MEDIUM** | Feature Service Duplication | Two different Feature classes with inconsistent logic | ⚠️ **Fix Required** |
| **2** | **MEDIUM** | Role Check Method | Permission checks use `$user->role` string instead of Spatie | ⚠️ **Fix Required** |
| **3** | **LOW** | API Envelope | Inconsistent error responses (errors vs data) | ℹ️ **Optional Cleanup** |
| **4** | ✅ **GOOD** | Config Features | All feature flags defined with defaults | ✅ Working |
| **5** | ✅ **GOOD** | Tenant Caching | Redis caching for tenant feature overrides | ✅ Working |
| **6** | ✅ **GOOD** | Legacy 410 | Deprecated endpoints return 410 with redirect | ✅ Working |
| **7** | ✅ **GOOD** | API Envelope | Success responses use { data: ... } correctly | ✅ Working |

---

## Critical Findings & Fixes

### Fix #1: Feature Service Duplication ⚠️ MEDIUM

**Problem:**
Two different Feature implementations exist with inconsistent logic:

**1. `App\Support\Feature`** (Simpler, older):
```php
// api/app/Support/Feature.php:19-26
public static function isEnabled(string $key, ?int $tenantId = null): bool
{
    $global = config("features.$key");
    if (!$tenantId) {
        return (bool) $global;
    }
    
    return \Illuminate\Support\Facades\Cache::remember("ff:$tenantId:$key", 300, function() use ($tenantId, $key, $global) {
        $over = \Illuminate\Support\Facades\DB::table('tenant_settings')
            ->where('tenant_id', $tenantId)
            ->where('key', "feature:$key")  // ❌ WRONG KEY FORMAT
            ->value('value');
        return is_null($over) ? (bool) $global : (bool) $over;
    });
}
```

**2. `App\Services\FeatureFlagsService`** (Comprehensive, newer):
```php
// api/app/Services/FeatureFlagsService.php:31
return Cache::remember($cacheKey, 300, function () use ($tenantId, $key, $global) {
    $row = DB::table('tenant_settings')
        ->where('tenant_id', $tenantId)
        ->where('key', 'features')  // ✅ CORRECT KEY FORMAT
        ->first();
    
    if ($row) {
        $tenantFeatures = (array) json_decode($row->value, true);
        $tenantValue = Arr::get($tenantFeatures, $key);
        
        if ($tenantValue !== null) {
            return (bool) $tenantValue;
        }
    }
    
    return (bool) $global;
});
```

**Key Differences:**
| Feature | `App\Support\Feature` | `FeatureFlagsService` |
|---------|----------------------|------------------------|
| Storage Key | `feature:attendance_v2` | `features` (JSON) |
| Data Format | Single value per row | JSON object in one row |
| Used In | Routes (attendance_v2.php) | Controllers |
| Supports UUID | ❌ No (only int) | ✅ Yes (int\|string) |

**Impact:**
- 🔴 **Routes using `Feature::isEnabled()` won't read tenant overrides correctly**
- The `attendance_v2.php` routes use `App\Support\Feature::isEnabled('attendance_v2')` which looks for `feature:attendance_v2` key
- But tenant settings are stored as JSON under key `features`
- **This means tenant overrides never work for route-level feature checks!**

**Evidence:**
```php
// Routes check (attendance_v2.php:10)
if (Feature::isEnabled('attendance_v2')) {
    // This only reads config('features.attendance_v2')
    // Tenant overrides are IGNORED!
}
```

**Why It's Wrong:**
- Two different storage formats for the same data
- Inconsistent API (one delegates to service, one doesn't)
- Routes can't read tenant feature overrides
- Potential data corruption if both are used

**Solution:**

**Option A: Use FeatureFlagsService Everywhere (Recommended)**
```diff
--- a/api/routes/modules/attendance_v2.php
+++ b/api/routes/modules/attendance_v2.php
@@ -1,12 +1,13 @@
 <?php
 
 use App\Http\Controllers\AttendanceV2Controller;
-use App\Support\Feature;
+use App\Services\FeatureFlagsService;
 use Illuminate\Http\Request;
 use Illuminate\Support\Facades\Route;
 
 Route::prefix('attendance')->middleware(['auth:sanctum'])->group(function () {
+    $featureService = app(FeatureFlagsService::class);
+    $tenantId = tenancy()->tenant?->id;
+    
     // V2 routes - only available when feature flag is enabled
-    if (Feature::isEnabled('attendance_v2')) {
+    if ($featureService->enabled('attendance_v2', $tenantId)) {
         Route::get('session/today', [AttendanceV2Controller::class, 'today']);
```

**Option B: Fix `App\Support\Feature` to Use FeatureFlagsService**
```diff
--- a/api/app/Support/Feature.php
+++ b/api/app/Support/Feature.php
@@ -10,17 +10,8 @@ class Feature
      * Check if a feature is enabled globally or for a tenant
      */
     public static function isEnabled(string $key, ?int $tenantId = null): bool
     {
-        $global = config("features.$key");
-        if (!$tenantId) {
-            return (bool) $global;
-        }
-        
-        return \Illuminate\Support\Facades\Cache::remember("ff:$tenantId:$key", 300, function() use ($tenantId, $key, $global) {
-            $over = \Illuminate\Support\Facades\DB::table('tenant_settings')
-                ->where('tenant_id', $tenantId)
-                ->where('key', "feature:$key")
-                ->value('value');
-            return is_null($over) ? (bool) $global : (bool) $over;
-        });
+        // Delegate to FeatureFlagsService for consistency
+        return app(\App\Services\FeatureFlagsService::class)->enabled($key, $tenantId);
     }
```

**Recommendation:** Use Option B (simpler, no route changes needed).

**Diff:**
```diff
--- a/api/app/Support/Feature.php
+++ b/api/app/Support/Feature.php
@@ -7,20 +7,8 @@ use App\Services\FeatureFlagsService;
 class Feature
 {
     /**
      * Check if a feature is enabled globally or for a tenant
+     * 
+     * @deprecated Use FeatureFlagsService directly for better control
      */
     public static function isEnabled(string $key, ?int $tenantId = null): bool
     {
-        $global = config("features.$key");
-        if (!$tenantId) {
-            return (bool) $global;
-        }
-        
-        return \Illuminate\Support\Facades\Cache::remember("ff:$tenantId:$key", 300, function() use ($tenantId, $key, $global) {
-            $over = \Illuminate\Support\Facades\DB::table('tenant_settings')
-                ->where('tenant_id', $tenantId)
-                ->where('key', "feature:$key")
-                ->value('value');
-            return is_null($over) ? (bool) $global : (bool) $over;
-        });
+        // Delegate to FeatureFlagsService for consistency
+        return app(FeatureFlagsService::class)->enabled($key, $tenantId);
     }
 
     /**
@@ -28,7 +16,7 @@ class Feature
      */
     public static function isEnabledForTenant(string $key, ?int $tenantId = null): bool
     {
-        return app(FeatureFlagsService::class)->enabled($key, $tenantId);
+        return self::isEnabled($key, $tenantId);
     }
 
     /**
```

---

### Fix #2: Role Check Uses String Instead of Spatie ⚠️ MEDIUM

**Problem:**
```php
// api/app/Http/Controllers/Api/V1/FeatureFlagsController.php:221
private function canUpdateFeatureFlags($user): bool
{
    // Only super admins and campus managers can update feature flags
    return in_array($user->role, ['super_admin', 'campus_manager']);
}
```

**Why It's Wrong:**
- User model doesn't have a `role` attribute (it's a Spatie relationship)
- Should use `$user->hasRole()` method from Spatie
- Hardcoded role names don't match constants in `App\Support\Roles`
- Will always return `false` and block legitimate role holders

**Impact:**
- ✅ Feature flag updates via API will fail with 403
- Campus Managers can't toggle features for their tenant
- Super Admins can't initialize features for new tenants

**Evidence:**
```php
// User model doesn't have 'role' attribute
$user->role // ❌ NULL or undefined

// Should use:
$user->hasRole('Campus Manager') // ✅ TRUE/FALSE
$user->hasAnyRole(['Super Admin', 'Campus Manager']) // ✅ TRUE/FALSE
```

**Solution:**
```diff
--- a/api/app/Http/Controllers/Api/V1/FeatureFlagsController.php
+++ b/api/app/Http/Controllers/Api/V1/FeatureFlagsController.php
@@ -4,6 +4,7 @@ namespace App\Http\Controllers\Api\V1;
 
 use App\Http\Controllers\Controller;
 use App\Models\TenantFeatureFlag;
+use App\Support\Roles;
 use Illuminate\Http\JsonResponse;
 use Illuminate\Http\Request;
 use Illuminate\Support\Facades\Log;
@@ -218,8 +219,8 @@ class FeatureFlagsController extends Controller
      */
     private function canUpdateFeatureFlags($user): bool
     {
         // Only super admins and campus managers can update feature flags
-        return in_array($user->role, ['super_admin', 'campus_manager']);
+        return $user->hasAnyRole([Roles::SUPER_ADMIN, Roles::CAMPUS_MANAGER]);
     }
 
     /**
@@ -227,7 +228,7 @@ class FeatureFlagsController extends Controller
      */
     private function canInitializeFeatureFlags($user): bool
     {
         // Only super admins can initialize feature flags
-        return $user->role === 'super_admin';
+        return $user->hasRole(Roles::SUPER_ADMIN);
     }
 }
```

---

### Fix #3: Inconsistent Error Responses ℹ️ LOW

**Current Situation:**
Success responses consistently use `{ data: ... }` envelope:
```json
{
  "data": {
    "token": "...",
    "user": { ... }
  }
}
```

But error responses use `{ errors: [...] }`:
```json
{
  "errors": [
    {
      "status": 401,
      "code": "AUTH_INVALID_CREDENTIALS",
      "title": "Invalid credentials",
      "detail": "The provided credentials are incorrect."
    }
  ]
}
```

While FeatureFlagsController uses different error format:
```json
{
  "type": "https://map-hms.dev/errors/tenant_required",
  "title": "Tenant Required",
  "status": 400,
  "detail": "This action requires a tenant context."
}
```

**Impact:**
- Minor inconsistency in error handling
- Mobile clients need to handle both formats
- Not critical, but not ideal

**Recommendation:**
Standardize on one error format across all controllers. Suggest:
```json
{
  "error": {
    "type": "validation_error",
    "message": "The provided credentials are incorrect.",
    "code": "AUTH_INVALID_CREDENTIALS",
    "details": { ... }
  }
}
```

**No immediate fix required** - document preferred format and gradually standardize.

---

## Architecture Review

### Feature Flag Configuration ✅ GOOD

```php
// config/features.php
return [
    // Core modules
    'attendance_module' => env('FEATURE_ATTENDANCE', true),
    'gate_module' => env('FEATURE_GATE_MODULE', true),
    'laundry_module' => env('FEATURE_LAUNDRY_MODULE', false),
    'sports_module' => env('FEATURE_SPORTS_MODULE', false),
    'otp_stepup' => env('FEATURE_OTP_STEPUP', false),
    
    // Attendance V2
    'attendance_v2' => env('FEATURE_ATTENDANCE_V2', true),
    'attendance_legacy_softkill' => env('FEATURE_ATTENDANCE_LEGACY_SOFTKILL', true),
    
    // Admin features
    'super_admin_staff_mgmt' => env('FEATURE_SUPER_ADMIN_STAFF_MGMT', true),
    'super_admin_reports' => env('FEATURE_SUPER_ADMIN_REPORTS', true),
    
    // Onboarding v2
    'onboarding_v2' => env('FEATURE_ONBOARDING_V2', false),
];
```

**Status:** ✅ **Well Organized**

**Features:**
- Clear naming convention (`FEATURE_*`)
- Sensible defaults (core modules ON, experimental OFF)
- Environment-driven configuration

---

### FeatureFlagsService Implementation ✅ GOOD

**Key Features:**
- ✅ Tenant-aware (supports per-tenant overrides)
- ✅ Redis caching (300s TTL)
- ✅ Graceful degradation (falls back to global on DB error)
- ✅ Supports both int and UUID tenant IDs
- ✅ JSON storage for all tenant features in one row

**Data Structure:**
```sql
-- tenant_settings table
tenant_id | key       | value
----------|-----------|---------------------------
"abc-123" | "features"| '{"attendance_v2":true,...}'
```

**Caching Strategy:**
```php
// Cache key: tenant:{tenant_id}:feature:{feature_key}
"tenant:abc-123:feature:attendance_v2" => true
```

**Status:** ✅ **Excellent Implementation**

---

### Legacy Endpoint Handling ✅ GOOD

**410 Gone Pattern:**
```php
// routes/modules/attendance_v2.php:22-31
Route::get('today', function () {
    if (Feature::isEnabled('attendance_legacy_softkill')) {
        return response()->json([
            'message' => 'This endpoint is deprecated',
            'location' => '/api/v1/attendance/session/today'
        ], 410);
    }
    // Fallback to legacy controller if softkill is disabled
    return app(\App\Http\Controllers\AttendanceController::class)->today(request());
});
```

**Status:** ✅ **Best Practice**

**Why This Is Good:**
- 410 Gone indicates permanent removal (correct HTTP status)
- Provides redirect location for mobile clients
- Can disable softkill during migration (graceful rollout)
- Mobile apps can auto-migrate API calls

**UAT Compliance:** ✅ **Matches Requirements**

---

### API Response Envelope Structure ✅ MOSTLY GOOD

**Success Responses:**
```json
{
  "data": {
    "id": "123",
    "name": "John Doe"
  }
}
```

**Paginated Responses:**
```json
{
  "data": [ ... ],
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 150
  }
}
```

**Laravel Resources:**
- ✅ All resources return data in correct envelope
- ✅ Nested relationships handled properly
- ✅ Date fields use ISO8601 format
- ✅ IDs cast to strings (UUID compatibility)

**Status:** ✅ **Consistent & Correct**

---

### Mobile Feature Flags Sync ✅ GOOD

```typescript
// mobile/src/services/feature-flags.service.ts:64-66
const response = await apiService.get<{ data: TenantFeatureFlags }>(
  '/tenant/feature-flags'
);
```

**Flow:**
1. Mobile app requests `/tenant/feature-flags`
2. API returns tenant-specific flags (with overrides)
3. Mobile caches locally (15 minutes)
4. Falls back to cached flags on error

**Status:** ✅ **Robust Implementation**

---

### Feature Flag Test Coverage

**Existing Test:**
```php
// api/tests/Feature/Infra/FeatureFlagsServiceTest.php
```

**Status:** ✅ **Tests exist** (basic coverage)

**Gaps:**
- No tests for route-level feature checks
- No tests for legacy softkill behavior
- No tests for permission checks

**Recommendation:** Add tests after fixing Feature service duplication.

---

## Validation Commands

### 1. Test Feature Service
```bash
php artisan tinker
$service = app(\App\Services\FeatureFlagsService::class);
$service->enabled('attendance_v2', null); // Should return true (config default)
$service->enabled('laundry_module', null); // Should return false
```

### 2. Test Tenant Overrides
```bash
# Create tenant override
DB::table('tenant_settings')->insert([
    'tenant_id' => 'abc-123',
    'key' => 'features',
    'value' => json_encode(['attendance_v2' => false]),
    'created_at' => now(),
    'updated_at' => now()
]);

# Test
$service->enabled('attendance_v2', 'abc-123'); // Should return false
```

### 3. Test Legacy 410 Endpoint
```bash
curl -X GET https://tenant.mapservices.in/v1/attendance/today \
  -H "Authorization: Bearer TOKEN"
# Expected: HTTP 410 with redirect location
```

### 4. Test Feature Flags API
```bash
curl -X GET https://tenant.mapservices.in/v1/tenant/feature-flags \
  -H "Authorization: Bearer TOKEN"
# Expected: { "data": { "attendance_v2": true, ... } }
```

---

## Files to Modify

### Fix #1: Feature Service Duplication
**File:** `api/app/Support/Feature.php`
```diff
(See Fix #1 above for full diff)
```

### Fix #2: Role Check Methods
**File:** `api/app/Http/Controllers/Api/V1/FeatureFlagsController.php`
```diff
(See Fix #2 above for full diff)
```

---

## Summary Table

| Component | Status | Action Required |
|-----------|--------|-----------------|
| config/features.php | ✅ Good | None |
| FeatureFlagsService | ✅ Good | None |
| App\Support\Feature | ⚠️ Broken | **Delegate to service** |
| Role checks | ⚠️ Broken | **Use hasRole() method** |
| API envelope | ✅ Good | Optional: Standardize errors |
| Legacy 410 | ✅ Good | None |
| Mobile sync | ✅ Good | None |
| Tenant caching | ✅ Good | None |

---

## Risk Assessment

### MEDIUM RISK - Feature Service
- **Impact:** Tenant overrides don't work for route-level checks
- **Business Impact:** Can't disable features per tenant via API
- **Fix Time:** 10 minutes (change delegation)
- **Fix:** Update `App\Support\Feature::isEnabled()` to delegate

### MEDIUM RISK - Role Checks
- **Impact:** Feature flag API always returns 403
- **Business Impact:** Can't manage features via API
- **Fix Time:** 5 minutes (use hasRole)
- **Fix:** Update permission check methods

### LOW RISK - Error Format
- **Impact:** Inconsistent error responses
- **Business Impact:** Mobile apps handle both formats (works but not ideal)
- **Fix Time:** Optional (30 minutes across controllers)
- **Fix:** Standardize error envelope

---

## Success Criteria

Phase 5 deployment is successful when:
- ✅ `Feature::isEnabled()` delegates to `FeatureFlagsService`
- ✅ Tenant overrides work for route-level feature checks
- ✅ Permission checks use `hasRole()` instead of `$user->role`
- ✅ Feature flags API returns 200 (not 403)
- ✅ Tests pass for feature service
- ✅ Mobile apps can fetch tenant-specific flags

---

## Next Steps

### Immediate
1. ⚠️ Apply Fix #1 (Feature service delegation)
2. ⚠️ Apply Fix #2 (Role check methods)
3. ⚠️ Test feature flag API endpoints
4. ⚠️ Verify tenant overrides work

### Optional
1. ℹ️ Standardize error response format
2. ℹ️ Add route-level feature flag tests
3. ℹ️ Document preferred error envelope

### Ready for Phase 6
**Phase 6 — Mobile Readiness (React Native)** can begin after Phase 5 fixes are applied.

---

## Phase 5 Complete ✅

**Status:** Audit Complete  
**Critical Issues:** 2 MEDIUM (Feature service, Role checks)  
**Optional Issues:** 1 LOW (Error format consistency)  
**Fixes Required:** 2 code changes  
**Fix Time:** ~15 minutes  

**Next Phase:** Phase 6 (Mobile Readiness) or APPLY FIXES

---

**Generated:** October 28, 2025  
**Review Phase:** 5 (Feature Flags & API Contracts)  
**Phases Complete:** 0, 1, 2, 3, 4, 5  
**Next:** Apply fixes or Phase 6

