# ReadinessReport_v1.2.md

**Generated:** 2025-10-01T18:20:13+05:30

## Executive Summary

MAP-HMS v1.0 readiness assessment against PRD_v1.1, ERD_v1.1, and API_Spec_v1.1.

### Quick Stats

- **API Routes:** 73
- **Migrations:** 36
- **Models:** 34
- **Policies:** 21
- **Jobs:** 8
- **Test Files:** 54

## Module Readiness Heatmap

| Module | API | UI | Jobs | Tests | Risk | Notes |
|--------|-----|----|----|-------|------|-------|
| Tenancy & Roles | 🛑 | ⚠️ | ➖ | 🛑 | ✅ |  |
| Onboarding | ✅ | ⚠️ | ➖ | ✅ | ✅ |  |
| Imports | ✅ | ⚠️ | ✅ | ✅ | ✅ |  |
| Rooms & Beds | ✅ | ⚠️ | ➖ | ✅ | ✅ |  |
| Out-Pass | ✅ | ⚠️ | ➖ | ✅ | ✅ |  |
| Gate | ✅ | ⚠️ | ➖ | ✅ | ✅ |  |
| Visitors | ✅ | ⚠️ | ➖ | ✅ | ✅ |  |
| Attendance | ✅ | ✅ | ✅ | ✅ | ✅ |  |
| Checklists | ✅ | ✅ | ✅ | ✅ | ✅ |  |
| Tickets | 🛑 | ⚠️ | ➖ | 🛑 | 🛑 | Not implemented - planned in PRD |
| Laundry | ✅ | ⚠️ | ➖ | ✅ | ⚠️ | Feature-flagged addon |
| Sports | ✅ | ⚠️ | ➖ | ✅ | ⚠️ | Feature-flagged addon |
| Notices | ✅ | ⚠️ | ➖ | ✅ | ✅ |  |
| Payments | 🛑 | ⚠️ | ➖ | 🛑 | 🛑 | S3 mode - not implemented |
| Dashboards | 🛑 | ✅ | ➖ | ✅ | ✅ | 7 widgets in Filament |

## Missing Components

### Tables
- gate_devices
- guest_visits

## Security Assessment

- **Policies Implemented:** 0
- **Audit Points:** 5
- **Notes:**
  - Tenant scoping via middleware
  - Role-based access via Spatie permissions
  - Step-up OTP required for sensitive actions (planned)

## Non-Functional Requirements

- **Rate Limits:** ✅
- **Sentry:** ⚠️
- **Horizon:** ⚠️
- **Cache:** ✅
- **Queue:** ✅
