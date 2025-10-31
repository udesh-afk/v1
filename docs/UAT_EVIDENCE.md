# UAT Evidence Report

**Date**: October 22, 2025  
**Tester**: Implementation Team  
**Environment**: Local Development  
**Purpose**: User Acceptance Testing for all roles

---

## Test Environment Setup

### Prerequisites
- [x] API Server running on http://localhost:8000
- [ ] `/etc/hosts` configured with subdomains
- [ ] Test users created in database
- [ ] Demo tenant exists

### Configuration
```
API URL: http://localhost:8000
Tenant Subdomain: demo-college.localhost
Test Database: map_hms_testing
```

---

## Section 1: Super Admin Panel

### Access Test
- **URL**: http://admin.localhost:8000/admin
- **Expected**: Login page loads
- **Result**: ⏸️ Pending
- **Screenshot**: N/A

### Login Flow
- **Phone**: +919999999999
- **OTP Method**: Check logs
- **Expected**: Dashboard loads after OTP verification
- **Result**: ⏸️ Pending
- **Notes**: 

### Dashboard
- **Expected Features**:
  - [ ] Tenant list visible
  - [ ] System health metrics
  - [ ] Recent activity feed
- **Result**: ⏸️ Pending
- **Observations**: 

### Tenant Management
- **Test**: Create new tenant
- **Steps**:
  1. Navigate to Tenants section
  2. Click "Create Tenant"
  3. Fill form (name, email, subdomain)
  4. Submit
- **Expected**: Tenant created, database provisioned
- **Result**: ⏸️ Pending
- **Issues**: 

---

## Section 2: Rector Panel

### Access Test
- **URL**: http://demo-college.localhost:8000/rector
- **Expected**: Login page with OTP input
- **Result**: ⏸️ Pending
- **Screenshot**: N/A

### Login Flow  
- **Phone**: +919876543210
- **OTP**: From logs
- **Expected**: Rector dashboard loads
- **Result**: ⏸️ Pending
- **Response Time**: N/A
- **Errors**: None

### Dashboard Overview
- **Expected Stats**:
  - [ ] Total students count
  - [ ] Present today count
  - [ ] Absent today count
  - [ ] Active gate passes count
  - [ ] Pending approvals count
- **Result**: ⏸️ Pending
- **Data Accuracy**: N/A

### Navigation Test
- **Sections to verify**:
  - [ ] Student Reports
  - [ ] Attendance Reports
  - [ ] Gate Pass Reports (with "Approvals" link)
  - [ ] Complaint Reports
  - [ ] Notices
  - [ ] Profile/Settings
- **Result**: ⏸️ Pending
- **Missing Sections**: 

### Approvals Workflow ⭐
**Test**: Gate pass approval with step-up OTP

#### Prerequisites
- Backend step-up OTP endpoints implemented
- Test gate pass in "pending" status exists

#### Steps
1. [ ] Click "✅ Approvals" button on dashboard
2. [ ] View list of pending gate passes
3. [ ] Click "Approve" on a gate pass
4. [ ] Step-up OTP modal appears
5. [ ] OTP sent to phone (check logs)
6. [ ] Enter OTP in modal
7. [ ] OTP verified
8. [ ] Gate pass status changes to "approved"
9. [ ] Student receives notification

#### Expected Results
- Approval button triggers OTP request
- OTP modal displays with clear instructions
- Invalid OTP shows error
- Valid OTP approves pass
- Audit log created

#### Actual Results
- **Status**: ⏸️ Pending (requires backend implementation)
- **Step-up OTP**: N/A
- **Approval Success**: N/A
- **Notifications**: N/A
- **Audit Log**: N/A

#### Issues Found
- None (not yet tested)

### Reports Access
- **Test**: Generate and download report
- **Steps**:
  1. Navigate to "Student Reports"
  2. Select date range
  3. Click "Generate Report"
  4. Download PDF/Excel
- **Expected**: Report downloads successfully
- **Result**: ⏸️ Pending
- **File Size**: N/A

### Logout
- **Expected**: Session cleared, redirects to login
- **Result**: ⏸️ Pending

---

## Section 3: Campus Manager Panel

### Access Test
- **URL**: http://demo-college.localhost:8000/campus-manager
- **Expected**: Login page loads
- **Result**: ⏸️ Pending

### Login Flow
- **Phone**: +919876543211
- **OTP**: From logs
- **Expected**: Campus Manager dashboard
- **Result**: ⏸️ Pending

### Dashboard
- **Expected Components**:
  - [ ] Quick stats (students, hostels, rooms)
  - [ ] Recent activity
  - [ ] Quick action buttons
- **Result**: ⏸️ Pending

### Student Import Wizard ⭐
**Test**: CSV import functionality

#### Steps
1. [ ] Navigate to "Students" section
2. [ ] Click "Import CSV"
3. [ ] Upload test CSV file
4. [ ] Map columns
5. [ ] Preview data
6. [ ] Confirm import
7. [ ] View import results

#### Expected
- Wizard shows 5 steps clearly
- CSV parsing works
- Validation errors shown
- Import completes successfully
- Students appear in list

#### Actual
- **Status**: ⏸️ Pending
- **CSV Upload**: N/A
- **Mapping**: N/A
- **Validation**: N/A
- **Import Success**: N/A
- **Students Created**: 0

#### Test CSV
```csv
student_uid,name,email,phone,hostel_name,room_number
STU001,John Doe,john@example.com,+919876543212,Hostel A,101
STU002,Jane Smith,jane@example.com,+919876543213,Hostel A,102
```

### Hostel Management
- **Test**: Create and edit hostel
- **Steps**:
  1. Navigate to "Hostels"
  2. Click "Create Hostel"
  3. Fill form (name, gender mode, capacity, curfew)
  4. Submit
  5. Verify hostel appears in list
  6. Edit hostel details
- **Expected**: Hostel CRUD works
- **Result**: ⏸️ Pending

### Room Allocation
- **Test**: Assign student to room
- **Steps**:
  1. Navigate to student detail
  2. Click "Assign Room"
  3. Select hostel and room
  4. Confirm assignment
- **Expected**: Student room updated
- **Result**: ⏸️ Pending

---

## Section 4: College Management Panel

### Access Test
- **URL**: http://demo-college.localhost:8000/college-mgmt
- **Expected**: Multi-campus dashboard
- **Result**: ⏸️ Pending

### Login Flow
- **Phone**: TBD
- **OTP**: From logs
- **Expected**: College Mgmt dashboard
- **Result**: ⏸️ Pending

### Multi-Campus View
- **Expected**:
  - [ ] Campus selector dropdown
  - [ ] Aggregated stats across campuses
  - [ ] Campus comparison charts
- **Result**: ⏸️ Pending

### Reports
- **Test**: Multi-campus report
- **Expected**: Data from all campuses
- **Result**: ⏸️ Pending

---

## Section 5: Mobile Apps (React Native)

### Student App Build

#### Build Verification
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npx react-native run-android --variant=studentDebug
```

- **Expected**: Build succeeds
- **Result**: ⏸️ Pending
- **Build Time**: N/A
- **Errors**: None

#### Role Validation
- **Test**: Try logging in with staff role
- **Expected**: "Unsupported Role" screen appears
- **Result**: ⏸️ Pending

#### QR Code Display
- **Steps**:
  1. Login as student
  2. Navigate to "Gate Pass"
  3. Tap "📱 QR" button
  4. QR code displays
- **Expected**: QR with student data
- **Result**: ⏸️ Pending
- **QR Data Valid**: N/A

### Staff App Build

#### Build Verification
```bash
npx react-native run-android --variant=staffDebug
```

- **Expected**: Build succeeds
- **Result**: ⏸️ Pending
- **Build Variant**: N/A

#### Role Validation
- **Test**: Try logging in with student role
- **Expected**: "Unsupported Role" screen appears
- **Result**: ⏸️ Pending

#### QR Scanner
- **Steps**:
  1. Login as guard
  2. Navigate to dashboard
  3. Tap "QR Scanner"
  4. Camera permission requested
  5. Grant permission
  6. Scan student QR code
- **Expected**: Student verified, gate action recorded
- **Result**: ⏸️ Pending (requires native config)
- **Camera Permission**: N/A
- **Scan Success**: N/A

---

## Section 6: E2E Tests (Playwright)

### Rector UAT Test

```bash
cd /Users/paragmasteh/Downloads/MAP/api/tests/e2e
npx playwright test rector-uat-test.spec.ts --headed
```

- **Expected**: All assertions pass
- **Result**: ⏸️ Pending
- **Pass/Fail**: 0/0
- **Duration**: N/A
- **Screenshots**: N/A

### Campus Manager Login Test

```bash
npx playwright test campus-manager-login.spec.ts --headed
```

- **Expected**: Login flow completes
- **Result**: ⏸️ Pending
- **Pass/Fail**: 0/0

---

## Issues Log

### Critical Issues (🔴 Blocker)
- None found yet

### High Priority Issues (🟡 Should Fix)
- None found yet

### Medium Priority Issues (🟢 Nice to Have)
- None found yet

### Low Priority Issues (⚪ Optional)
- None found yet

---

## Performance Metrics

### API Response Times
- **Dashboard Load**: N/A
- **Gate Pass List**: N/A
- **Student Import**: N/A
- **Report Generation**: N/A

### Mobile App Metrics
- **App Launch Time**: N/A
- **QR Generation Time**: N/A
- **QR Scan Time**: N/A
- **Offline Queue Sync**: N/A

---

## Browser Compatibility

### Tested Browsers
- [ ] Chrome (recommended)
- [ ] Safari
- [ ] Firefox
- [ ] Edge

### Mobile Browser
- [ ] iOS Safari
- [ ] Android Chrome

---

## UAT Sign-off

### Rector Role
- **Tester**: _______________
- **Date**: _______________
- **Status**: ⏸️ Pending
- **Signature**: _______________

### Campus Manager Role
- **Tester**: _______________
- **Date**: _______________
- **Status**: ⏸️ Pending
- **Signature**: _______________

### College Management Role
- **Tester**: _______________
- **Date**: _______________
- **Status**: ⏸️ Pending
- **Signature**: _______________

### Mobile Apps
- **Tester**: _______________
- **Date**: _______________
- **Status**: ⏸️ Pending
- **Signature**: _______________

---

## Summary

### Tests Completed: 0/50+
### Tests Passed: 0
### Tests Failed: 0
### Issues Found: 0

### Overall Status: ⏸️ **TESTING IN PROGRESS**

### Next Steps
1. Configure `/etc/hosts` with subdomains
2. Verify API server is running
3. Start manual panel walkthroughs
4. Run Playwright E2E tests
5. Configure mobile native permissions
6. Test mobile apps
7. Collect screenshots and evidence
8. Document all issues
9. Get stakeholder sign-off

---

**Evidence Collection Status**: Started  
**UAT Completion**: 0%  
**Estimated Completion**: TBD



