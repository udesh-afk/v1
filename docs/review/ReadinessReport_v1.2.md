# ReadinessReport_v1.2.md

**Generated:** 2025-10-06T13:32:59+05:30

## Executive Summary

MAP-HMS v1.0 readiness assessment against PRD_v1.1, ERD_v1.1, and API_Spec_v1.1.

### Quick Stats

- **API Routes:** 80
- **Migrations:** 38
- **Models:** 36
- **Policies:** 22
- **Jobs:** 8
- **Test Files:** 76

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
- **Horizon:** ✅
- **Cache:** ✅
- **Queue:** ✅
