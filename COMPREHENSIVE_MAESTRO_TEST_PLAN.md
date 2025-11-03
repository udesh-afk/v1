# Comprehensive Maestro Test Plan for Staff App

**Goal**: Create comprehensive Maestro tests for all 8 staff roles to verify production readiness.

**Date**: January 2025

---

## Test Coverage by Role

### 1. Campus Manager ✅
**Tests:**
- Dashboard access
- Campus/Hostel management
- View statistics
- Settings access

**Maestro Test File**: `maestro/campus-manager-test.yaml`

---

### 2. Rector ✅
**Tests:**
- Dashboard access
- Gate pass approvals (single)
- **Bulk approval** (new feature)
- Step-up OTP verification

**Maestro Test File**: `maestro/rector-test.yaml`
- Includes bulk approval test (already created)

---

### 3. Warden ✅
**Tests:**
- Dashboard access
- View rooms
- Mark attendance
- **Unmarked students tracking** (new feature)
- Submit room attendance
- View requests

**Maestro Test File**: `maestro/warden-test.yaml`

---

### 4. Guard ✅
**Tests:**
- Dashboard access
- QR Scanner
- Manual Entry
- Emergency Exit
- Visitor Management
- Security Incident reporting
- Gate Entry/Exit recording

**Maestro Test File**: `maestro/guard-test.yaml`

---

### 5. HK Supervisor ✅
**Tests:**
- Dashboard access
- **Today's Checklist** (new feature)
- Mark checklist items
- Add notes/comments
- Submit checklist
- Ticket management
- Create tickets
- Update ticket status
- Self-assignment

**Maestro Test File**: `maestro/hk-supervisor-test.yaml`
- Includes checklist test (already created)

---

### 6. RM Supervisor ✅
**Tests:**
- Dashboard access
- **Today's Checklist** (new feature)
- Mark checklist items
- Add notes/comments
- Submit checklist
- Ticket management
- Create tickets with **Parts Cost** (new feature)
- Update ticket status
- Self-assignment

**Maestro Test File**: `maestro/rm-supervisor-test.yaml`
- Includes checklist and ticket tests (already created)

---

### 7. Laundry Manager ⚠️
**Tests:**
- Dashboard access (if feature enabled)
- Laundry workflow (if enabled)

**Maestro Test File**: `maestro/laundry-manager-test.yaml`
**Note**: Only test if feature flag enabled

---

### 8. Sports Manager ⚠️
**Tests:**
- Dashboard access
- View sports sessions
- Blockout management (if implemented)

**Maestro Test File**: `maestro/sports-manager-test.yaml`

---

## Test Execution Strategy

### Test Runner
Create `run-all-staff-tests.sh` that:
1. Checks device connectivity
2. Runs tests for each role sequentially
3. Generates pass/fail report
4. Outputs results to `test-results/staff-{timestamp}.json`

### Test Organization
```
mobile/maestro/
├── campus-manager-test.yaml
├── rector-test.yaml
├── warden-test.yaml
├── guard-test.yaml
├── hk-supervisor-test.yaml
├── rm-supervisor-test.yaml
├── laundry-manager-test.yaml
├── sports-manager-test.yaml
└── run-all-staff-tests.sh
```

---

## Success Criteria

Each test should verify:
- ✅ Login successful
- ✅ Dashboard loads
- ✅ Core features accessible
- ✅ New features work (if applicable)
- ✅ No crashes or errors
- ✅ Navigation works

---

## Next Steps

1. Create comprehensive test files for each role
2. Create unified test runner script
3. Run all tests
4. Generate test results report
5. Document what's complete and what's not

---

**Status**: Planning Complete, Ready for Implementation

