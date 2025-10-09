# Comprehensive Test Fix Plan
**Date:** October 7, 2025  
**Current Status:** 206 tests failing  
**Target:** Fix all high-impact issues  

---

## Analysis Summary

### Failure Categories (By Impact)

| Category | Count | Impact | Priority |
|----------|-------|--------|----------|
| **VACUUM in transaction** | 33 | HIGH | 🔴 P0 |
| **Database integrity (tenant_id, phone, hostel_id)** | 18 | HIGH | 🔴 P0 |
| **BindingResolutionException (Services)** | 11 | MEDIUM | 🟡 P1 |
| **InvalidFormatException (Date/Time)** | 3 | MEDIUM | 🟡 P1 |
| **Validation mismatches** | 21 | MEDIUM | 🟡 P1 |
| **Authorization/Policy (403)** | 47 | LOW | 🟢 P2 |
| **Business logic bugs** | 73 | LOW | 🟢 P3 |
| **TOTAL** | **206** | | |

---

## Phase 1: Critical Database Issues (51 tests) 🔴

### 1.1 VACUUM in Transaction Error (33 tests)

**Issue:**
```
SQLSTATE[HY000]: General error: 1 cannot VACUUM from within a transaction
```

**Affected Tests:**
- All `RbacSmokeTest` tests (10)
- All `UatSmokeTest` tests (13)
- All `DemoSeederHealthTest` tests (10)

**Root Cause:**
Tests calling `DB::statement('vacuum')` or seeders with VACUUM inside transactions

**Solution:**
- Remove VACUUM calls from seeders
- Use `RefreshDatabase` trait properly
- Or conditionally skip VACUUM in test environment

**Files to Check:**
- `DemoTenantSeeder.php` (line 480)
- Any seeder calling `VACUUM`
- Test setup/teardown methods

---

### 1.2 Missing tenant_id (4 tests)

**Issue:**
```
SQLSTATE[23000]: NOT NULL constraint failed: staff_assignments.tenant_id
SQLSTATE[23000]: NOT NULL constraint failed: attendance_sessions.hostel_id
```

**Affected Tests:**
- `TokenRevocationTest` (2 tests)
- `AttendanceSessionTest` (1 test)
- `OnboardingWizardIntegrationTest` (1 test)

**Solution:**
- Update factories to include tenant_id
- Fix `staff_assignments` pivot table inserts
- Ensure all model factories have proper tenant scoping

**Files to Fix:**
```php
// database/factories/StaffAssignmentFactory.php
'tenant_id' => $this->faker->numberBetween(1, 10),

// When using attach/sync on relationships
$user->staffHostels()->attach($hostelId, [
    'tenant_id' => $user->tenant_id, // ADD THIS
    'assigned_at' => now(),
]);
```

---

### 1.3 Missing phone field (1 test)

**Issue:**
```
SQLSTATE[23000]: NOT NULL constraint failed: users.phone
```

**Affected:**
- `OnboardingWizardIntegrationTest`

**Solution:**
```php
// In OnboardingWizardService or test
'phone' => $phone ?? fake()->phoneNumber(),
```

---

## Phase 2: Service Binding Issues (11 tests) 🟡

### 2.1 BindingResolutionException

**Affected:**
- `TicketsResourceTest` (5 tests)
- `MetricsServiceTest` (5 tests)  
- `AttachmentScanWorkflowTest` (2 tests)

**Root Cause:**
Services not properly bound in service providers for test environment

**Solution:**
```php
// In tests/TestCase.php or specific test
protected function setUp(): void
{
    parent::setUp();
    
    // Mock or bind required services
    $this->app->singleton(MetricsService::class, function() {
        return new MetricsService(/* ... */);
    });
}
```

---

## Phase 3: Date/Format Issues (3 tests) 🟡

### 3.1 InvalidFormatException

**Affected:**
- `AttendanceScheduleTest` (3 tests)

**Root Cause:**
Date format mismatch or invalid date strings

**Solution:**
- Use `Carbon::parse()` with proper timezone
- Ensure date fields accept the format being passed

---

## Phase 4: Validation Mismatches (21 tests) 🟡

**Examples:**
- Missing `mime` field (should be `mime_type`)
- Field name mismatches
- Required fields not provided

**Solution:**
- Audit validation rules vs test data
- Update FormRequest classes or test payloads

---

## Phase 5: Payment/Webhook Issues (5 tests) 🟡

### 5.1 BadMethodCallException

**Affected:**
- `RazorpayWebhookTest` (5 tests)

**Root Cause:**
Missing methods or mock setup issues

**Solution:**
- Implement missing webhook handler methods
- Or properly mock Razorpay SDK in tests

---

## Phase 6: Authorization/Policy (47 tests) 🟢

**These are actually feature-level issues:**
- Users don't have proper roles/permissions in test setup
- Policies returning false when they should return true
- Scope checks failing

**Solution:** 
- Review each test's user setup
- Assign proper roles and permissions
- Fix policy logic if incorrect

---

## Phase 7: Business Logic (73 tests) 🟢

These require individual attention:
- Sports enrollment capacity logic
- Out-pass policy enforcement  
- Attendance session state transitions
- etc.

**Approach:**
- Fix one feature area at a time
- Start with highest-value features

---

## Recommended Execution Order

### Quick Wins (Can be done now):
1. ✅ Remove VACUUM calls from seeders
2. ✅ Add tenant_id to staff_assignments
3. ✅ Add phone defaults to user creation
4. ✅ Fix hostel_id in attendance factories

**Expected Impact:** +51 tests passing (33 VACUUM + 18 DB integrity)

### Medium Effort (Next session):
5. Bind missing services in TestCase
6. Fix date format issues
7. Fix validation field name mismatches

**Expected Impact:** +35 tests passing

### Longer Term (Separate tasks):
8. Authorization/policy review
9. Business logic bugs

**Expected Impact:** +120 tests passing

---

## Immediate Actions (This Session)

Let me tackle the **Quick Wins** that will fix 50+ tests:

### Action 1: Remove VACUUM from Seeders
### Action 2: Fix staff_assignments tenant_id
### Action 3: Fix missing phone in user creation  
### Action 4: Fix attendance session hostel_id

---

**Status:** Ready to implement Phase 1 fixes

