# Mobile UI Presence Matrix

**Date:** October 6, 2025  
**Discovery Method:** File system analysis of `src/screens/` directory

---

## 📱 UI Presence by Role

| Role | UI Present | Screens Found | Key Features | Status |
|------|------------|---------------|--------------|--------|
| **Guard** | ✅ YES | 5 screens | Gate operations, Visitors, Out-passes | **FULL UI** |
| **Student** | ⚠️ PARTIAL | 3 screens | Out-pass management only | **LIMITED UI** |
| **Warden** | ❌ NO | 0 screens | None | **API ONLY** |
| **HK Supervisor** | ❌ NO | 0 screens | None | **API ONLY** |
| **RM Supervisor** | ❌ NO | 0 screens | None | **API ONLY** |
| **Laundry Manager** | ❌ NO | 0 screens | None | **API ONLY** |
| **Sports Manager** | ❌ NO | 0 screens | None | **API ONLY** |

---

## 📋 Detailed Screen Analysis

### **Guard Role - ✅ FULL UI PRESENT**
**Location:** `src/screens/Guard/`
- ✅ `GateHome.tsx` - Main dashboard with stats and navigation
- ✅ `GateOut.tsx` - Record student OUT with QR/OTP/Manual options
- ✅ `GateIn.tsx` - Record student IN with late detection
- ✅ `OutPassesToday.tsx` - View approved out-passes for today
- ✅ `VisitorsToday.tsx` - Manage visitor allow/deny operations

**Coverage:** Complete Guard workflow coverage

### **Student Role - ⚠️ PARTIAL UI PRESENT**
**Location:** `src/screens/Student/`
- ✅ `OutPass/CreateOutPassScreen.tsx` - Create out-pass requests
- ✅ `OutPass/OutPassDetailScreen.tsx` - View out-pass details
- ✅ `OutPass/OutPassListScreen.tsx` - List student's out-passes
- ❌ **Missing:** Tickets management screens
- ❌ **Missing:** Notices viewing screens

**Coverage:** Out-pass management only (partial workflow)

### **Warden Role - ❌ NO UI PRESENT**
**Location:** None found
- ❌ No attendance session management screens
- ❌ No room roster screens
- ❌ No attendance marking screens

**Coverage:** None - requires API-only testing

### **HK Supervisor Role - ❌ NO UI PRESENT**
**Location:** None found
- ❌ No ticket management screens
- ❌ No assignment screens

**Coverage:** None - requires API-only testing

### **RM Supervisor Role - ❌ NO UI PRESENT**
**Location:** None found
- ❌ No ticket management screens
- ❌ No assignment screens

**Coverage:** None - requires API-only testing

### **Laundry Manager Role - ❌ NO UI PRESENT**
**Location:** None found
- ❌ No laundry cycle management screens
- ❌ No pickup/delivery screens

**Coverage:** None - requires API-only testing

### **Sports Manager Role - ❌ NO UI PRESENT**
**Location:** None found
- ❌ No sports event management screens
- ❌ No equipment management screens

**Coverage:** None - requires API-only testing

---

## 🎯 UAT Strategy by Role

### **Full UI Testing (1 role)**
- **Guard:** Complete mobile app UAT with screenshots and manual testing

### **Partial UI Testing (1 role)**
- **Student:** Test available out-pass screens, API-only for tickets/notices

### **API-Only Testing (5 roles)**
- **Warden:** Backend attendance API validation
- **HK Supervisor:** Backend ticket API validation  
- **RM Supervisor:** Backend ticket API validation
- **Laundry Manager:** Backend laundry API validation
- **Sports Manager:** Backend sports API validation

---

## 📊 Summary Statistics

- **Total Roles:** 7
- **Full UI Coverage:** 1 (14%)
- **Partial UI Coverage:** 1 (14%)
- **API-Only Coverage:** 5 (72%)

**Mobile App Status:** MVP focused on Guard operations with limited Student support
