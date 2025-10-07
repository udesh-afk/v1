# Mobile App Coverage Matrix

## Executive Summary
**TL;DR:** Single React Native app with role-based navigation. Student app has basic outpass functionality. Staff apps (Warden, Guard, Supervisors) have partial implementations. Major gaps in payments, media capture, and offline functionality.

## Repository Structure
- **Type:** Monorepo with single React Native app
- **Location:** `/mobile/` directory
- **Architecture:** Role-based navigation with separate navigators per role
- **State Management:** Zustand stores per module
- **Navigation:** React Navigation v6 with native stack

## Coverage Matrix

| Requirement | Screen/Route | Exists? | Hooked? | Form/Validation? | Media? | Offline? | Notes |
|-------------|--------------|---------|---------|------------------|--------|----------|-------|
| **STUDENT APP** |
| Registration/Login (OTP) | LoginScreen | ✅ | ✅ | ✅ | ❌ | ❌ | Basic email/password, no OTP |
| Payments (Razorpay) | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Guest Entry+Payment | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Attendance (view) | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| R&M request (photo) | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Housekeeping request (photo) | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Out-pass | OutPassList, OutPassCreate, OutPassDetail | ✅ | ✅ | ✅ | ❌ | ❌ | Basic forms, no photo evidence |
| Leave | OutPassCreate | ✅ | ✅ | ✅ | ❌ | ❌ | Part of outpass flow |
| Sick/Medical | OutPassCreate | ✅ | ✅ | ✅ | ❌ | ❌ | Part of outpass flow |
| Feedback | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Room change | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Announcements | NoticesList | ✅ | ✅ | ❌ | ❌ | ❌ | Read-only list |
| Sports slot booking (FIFO) | SportsList, SportsDetail | ✅ | ✅ | ✅ | ❌ | ❌ | Basic booking, no FIFO logic |
| Laundry request (with payment) | LaundryList, LaundryDetail | ✅ | ✅ | ✅ | ❌ | ❌ | Basic forms, no payment |
| **WARDEN APP** |
| Shift/HT | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Audits | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Equipment checks | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Student requests | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Attendance marking | AttendanceSessionToday, RoomRoster | ✅ | ✅ | ✅ | ❌ | ❌ | Basic attendance UI |
| Parcel/incident/sick | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Special requests | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Feedback collection | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Announcements | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| **R&M SUPERVISOR** |
| Shift/property audits | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Requests | TicketQueue, TicketDetail | ✅ | ✅ | ✅ | ❌ | ❌ | Basic ticket management |
| Reports | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Inventory | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Snag uploads | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| RO/water tank | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| **HOUSEKEEPING** |
| Audits | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Staff attendance | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Uniform & common-area cleaning | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| HK requests | TicketQueue, TicketDetail | ✅ | ✅ | ✅ | ❌ | ❌ | Part of supervisor flow |
| Allocation/material distribution | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Pest/deep cleaning & inventory | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| **SECURITY/GUARD** |
| Duty HT | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Uniform checks | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Leave/out-pass requests | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| QR-based out-pass/leave | GateOut, GateIn | ✅ | ✅ | ✅ | ❌ | ❌ | Manual entry only, no QR |
| Entry/exit logs | GateOut, GateIn | ✅ | ✅ | ✅ | ❌ | ❌ | Basic logging |
| Guest verification | VisitorsToday | ✅ | ✅ | ✅ | ❌ | ❌ | Basic allow/deny |
| **LAUNDRY MANAGER** |
| Manage requests | LaundryList, LaundryDetail | ✅ | ✅ | ✅ | ❌ | ❌ | Basic CRUD |
| History | LaundryList | ✅ | ✅ | ❌ | ❌ | ❌ | List view only |
| Queries to campus manager | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Payment ability | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| **SPORTS BOOKING** |
| Create slots (FIFO) | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| Approve/reject | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |
| History | SportsList | ✅ | ✅ | ❌ | ❌ | ❌ | List view only |
| Queries | - | ❌ | ❌ | ❌ | ❌ | ❌ | **Gap: Not Implemented** |

## Key Findings

### ✅ Implemented (8/47 requirements)
- Basic outpass creation/viewing for students
- Basic attendance marking for wardens
- Basic ticket management for supervisors
- Basic gate operations for guards
- Basic laundry/sports listing

### ❌ Major Gaps (39/47 requirements)
- **Payments:** No Razorpay integration
- **Media Capture:** No camera/photo functionality
- **Offline Support:** No offline queues or sync
- **QR Scanning:** No QR code scanning capability
- **Push Notifications:** Firebase configured but not fully implemented
- **Deep Linking:** No deep link handling
- **Role-specific features:** Most staff role features missing

### 🔧 Technical Debt
- Hardcoded API URLs in multiple files
- Global token usage (`globalThis.TOKEN`)
- Missing error boundaries
- No accessibility features
- No internationalization support
