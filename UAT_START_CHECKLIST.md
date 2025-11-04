# UAT Start Checklist - Student App 21 Points

## Date: 2025-11-03
## Status: 🔄 **READY TO BEGIN**

---

## Pre-UAT Setup Checklist

### Environment Setup
- [ ] **Backend API Deployed to Staging**
  ```bash
  # Verify API is accessible
  curl https://staging-api.mapservices.in/api/v1/healthz
  ```

- [ ] **Mobile App Build Available**
  - [ ] Android APK available
  - [ ] iOS IPA available (if applicable)
  - [ ] Build version number updated
  - [ ] Build signed with correct keys

- [ ] **Test Environment Configured**
  - [ ] Staging database ready
  - [ ] Test tenant created
  - [ ] Test data prepared
  - [ ] Network connectivity verified

### Test Accounts Setup
- [ ] **Student Test Accounts Created**
  - [ ] Account with tenant logo configured
  - [ ] Account without tenant logo
  - [ ] Account with various states (pending, approved, rejected requests)

- [ ] **Test Data Prepared**
  - [ ] Sample leaves data
  - [ ] Sample sick leaves data
  - [ ] Sample guest entries data
  - [ ] Sample room changes data
  - [ ] Sample tickets data

### Documentation Ready
- [ ] **UAT Test Cases Document**
  - [ ] File: `docs/STUDENT_APP_21_POINTS_UAT_UPDATE.md`
  - [ ] 78 test cases documented
  - [ ] Priority levels assigned

- [ ] **UAT Execution Plan**
  - [ ] File: `docs/UAT_EXECUTION_PLAN.md`
  - [ ] Execution strategy defined
  - [ ] Timeline planned

- [ ] **UAT Tracking Sheet**
  - [ ] Test case tracking template ready
  - [ ] Issue tracking template ready
  - [ ] Results recording template ready

### Team Briefing
- [ ] **UAT Testers Identified**
  - [ ] Testers assigned
  - [ ] Testers briefed
  - [ ] Testing schedule communicated

- [ ] **Stakeholders Notified**
  - [ ] UAT schedule communicated
  - [ ] Expected timeline shared
  - [ ] Sign-off process explained

---

## UAT Execution Readiness

### Test Cases Ready
- [ ] **P0 (Critical) Tests**: 15 test cases
  - [ ] Test cases reviewed
  - [ ] Test steps clear
  - [ ] Expected results defined

- [ ] **P1 (High) Tests**: 25 test cases
  - [ ] Test cases reviewed
  - [ ] Dependencies identified

- [ ] **P2 (Medium) Tests**: 30 test cases
  - [ ] Test cases reviewed

- [ ] **P3 (Low) Tests**: 8 test cases
  - [ ] Test cases reviewed

### Test Tools Ready
- [ ] **Test Execution Tools**
  - [ ] Test tracking sheet (Excel/Google Sheets)
  - [ ] Screenshot capture tool
  - [ ] Issue tracking system (Jira/GitHub Issues)

- [ ] **Communication Tools**
  - [ ] Slack/Teams channel for updates
  - [ ] Daily standup scheduled
  - [ ] Issue reporting process defined

---

## Quick Start Commands

### Verify Backend API
```bash
# Test API health
curl https://staging-api.mapservices.in/api/v1/healthz

# Test student endpoints
curl -X GET https://staging-api.mapservices.in/api/v1/student/leaves \
  -H "Authorization: Bearer {test_token}" \
  -H "Accept: application/json"
```

### Verify Mobile App
```bash
# Android - Install APK
adb install path/to/app-student-debug.apk

# iOS - Install via TestFlight
# Or build and install via Xcode
```

---

## First Day UAT Tasks

### Morning (P0 Tests - Critical)
1. **TC-001 to TC-015**: Execute P0 tests
2. Document results immediately
3. Report any critical blockers
4. Address blockers before proceeding

### Afternoon (P0 Tests - Critical)
1. Continue P0 tests if not completed
2. Review P0 results
3. Address any issues found
4. Prepare for P1 tests

---

## Success Criteria for UAT

### UAT Pass Criteria
- ✅ All P0 (Critical) tests pass
- ✅ All P1 (High) tests pass
- ✅ ≥90% of P2 (Medium) tests pass
- ✅ ≥80% of P3 (Low) tests pass
- ✅ No critical blockers
- ✅ Stakeholder sign-off received

### UAT Fail Criteria
- ❌ Any P0 test fails
- ❌ >2 P1 tests fail
- ❌ Critical blockers exist
- ❌ Stakeholder rejection

---

## Issue Tracking

### Issue Severity Levels
- **Critical (P0)**: Blocks testing, must fix immediately
- **High (P1)**: Major functionality broken, fix before deployment
- **Medium (P2)**: Minor issue, can fix in next release
- **Low (P3)**: Cosmetic issue, nice to have

### Issue Reporting Template
```
Issue ID: ISS-XXX
Test Case: TC-XXX
Severity: Critical/High/Medium/Low
Priority: P0/P1/P2/P3
Feature: [Feature Name]

Description:
[Issue description]

Steps to Reproduce:
1. [Step 1]
2. [Step 2]

Expected Behavior:
[What should happen]

Actual Behavior:
[What actually happens]

Screenshot: [If applicable]
Environment: [Device/OS/Browser]
Status: Open/In Progress/Fixed/Closed
```

---

## Daily Status Report Template

```
UAT Daily Status Report
Date: [Date]
Day: [Day X of Y]

Summary:
- Tests Executed: X
- Tests Passed: Y
- Tests Failed: Z
- Tests Blocked: N

Results by Priority:
- P0 (Critical): X/Y passed
- P1 (High): X/Y passed
- P2 (Medium): X/Y passed
- P3 (Low): X/Y passed

Issues Found Today:
- Critical: X
- High: Y
- Medium: Z
- Low: N

Blockers:
[List any blockers]

Next Day Plan:
[What will be tested tomorrow]
```

---

## Ready to Begin? ✅

### Checklist Complete
- [ ] All environment setup complete
- [ ] All test accounts created
- [ ] All documentation ready
- [ ] Team briefed
- [ ] Tools ready

### Start UAT
1. Begin with P0 (Critical) tests
2. Execute test cases systematically
3. Document results immediately
4. Report issues as they're found
5. Track progress daily

---

**Document Created**: 2025-11-03  
**Status**: ✅ **READY TO BEGIN UAT**  
**Next Action**: Complete pre-UAT setup checklist, then begin P0 tests

---

**Document End**

