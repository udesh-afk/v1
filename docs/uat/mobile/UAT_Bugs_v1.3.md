# Mobile UAT Defects v1.3

**Date:** October 6, 2025  
**UAT Engineer:** AI Assistant (Claude)  
**Branch:** chore/mobile-uat-v1.3

---

## 🐛 Defects Summary

| ID | Title | Severity | Status | Module | Impact |
|----|-------|----------|--------|--------|--------|
| MOB-001 | Guard role cannot access mobile API endpoints | S2 (Major) | Open | Authentication | Blocks full UAT execution |
| MOB-002 | Automated test configuration issues | S3 (Minor) | Open | Testing | Prevents automated test coverage |
| MOB-003 | Student credentials missing email addresses | S3 (Minor) | Open | Demo Data | Limits mobile login testing |

---

## 📋 Detailed Defect Reports

### **MOB-001: Guard Role API Access**
- **Severity:** S2 (Major)
- **Priority:** High
- **Status:** Open
- **Module:** Authentication & Authorization
- **Assignee:** Backend Team

**Description:**  
Guard role users cannot access mobile API endpoints, receiving "You do not have access to this application" error (403).

**Steps to Reproduce:**
1. Login as guard@demo.map.ac.in with password demo123
2. Attempt to access `/api/v1/gate/outpasses/today`
3. Observe 403 error response

**Expected Result:**  
Guard should have access to all gate-related API endpoints for mobile app functionality.

**Actual Result:**  
Access denied with HTTP 403 and message "You do not have access to this application."

**Impact:**  
Blocks full UAT execution as Guard is the primary role for mobile app testing.

**Suggested Fix:**  
Review and update role permissions to grant Guard role access to mobile API endpoints.

---

### **MOB-002: Automated Test Configuration**
- **Severity:** S3 (Minor)
- **Priority:** Medium
- **Status:** Open
- **Module:** Testing Infrastructure
- **Assignee:** Mobile Team

**Description:**  
Jest automated tests fail due to Babel/TypeScript configuration issues and native module mocking problems.

**Steps to Reproduce:**
1. Navigate to mobile directory
2. Run `npm test`
3. Observe syntax errors and native module failures

**Expected Result:**  
All test suites should run successfully and provide coverage metrics.

**Actual Result:**  
All 4 test suites fail with configuration errors:
- Syntax errors in TypeScript parsing
- Native module AsyncStorage not properly mocked
- NetInfo module mocking issues

**Impact:**  
Prevents automated test coverage and regression testing.

**Suggested Fix:**  
- Fix Babel configuration for TypeScript parsing
- Update Jest setup for proper native module mocking
- Resolve import path issues

---

### **MOB-003: Student Credentials Missing**
- **Severity:** S3 (Minor)
- **Priority:** Medium
- **Status:** Open
- **Module:** Demo Data
- **Assignee:** Backend Team

**Description:**  
Demo seeder doesn't provide student email addresses, showing empty fields in credential output.

**Steps to Reproduce:**
1. Run `make print-creds`
2. Observe student credentials section
3. Notice empty email fields

**Expected Result:**  
Students should have email addresses for mobile app login testing.

**Actual Result:**  
Student email fields are empty in credential output.

**Impact:**  
Limits mobile login testing scenarios and user flow validation.

**Suggested Fix:**  
Update demo seeder to generate proper student email addresses for mobile testing.

---

## 📊 Defect Statistics

### **By Severity**
- **S1 (Blocker):** 0
- **S2 (Major):** 1
- **S3 (Minor):** 2
- **S4 (Nit):** 0

### **By Module**
- **Authentication:** 1
- **Testing:** 1
- **Demo Data:** 1

### **By Status**
- **Open:** 3
- **In Progress:** 0
- **Resolved:** 0
- **Closed:** 0

---

## 🎯 Resolution Priority

### **High Priority (S2)**
1. **MOB-001** - Guard role API access (blocks UAT completion)

### **Medium Priority (S3)**
1. **MOB-002** - Automated test configuration
2. **MOB-003** - Student credentials missing

---

## 📝 Notes

- All defects are documented with clear reproduction steps
- Suggested fixes are provided for each defect
- Impact assessment indicates UAT blocking issues
- Priority levels align with UAT completion requirements

---

**Report Generated:** October 6, 2025  
**Next Review:** After defect resolution
