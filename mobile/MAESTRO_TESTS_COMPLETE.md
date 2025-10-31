# Maestro Testing Complete - All Staff Roles

## Summary

All Maestro test files have been created and configured for testing all 8 staff roles in the MAP HMS Staff application.

## Changes Made

### 1. Auth Store Updates
- Added test users for all 8 staff roles
- Each role has unique phone number for testing
- Fixed role mapping to use snake_case internally

### 2. Icon Standardization
All emoji icons replaced with Ionicons across all staff dashboards:

- **HK Supervisor Dashboard**: Cleaning, Room Maintenance, Staff, Schedule, Inventory, Tickets icons
- **RM Supervisor Dashboard**: Room Allocation, Transfer, Vacancy, Maintenance, Inspection icons
- **Laundry Manager Dashboard**: Laundry, Item Tracking, Status, Staff, Inventory icons
- **Sports Manager Dashboard**: Daily Checklist, Facilities, Bookings icons
- **Security Guard Dashboard**: QR Scanner, Manual Entry, Active Passes, Gate Logs, Emergency icons
- **Rector Dashboard**: Reports, Attendance, Approvals, Gate Pass, Notices icons

### 3. Maestro Test Files Created

#### Individual Role Tests
- `staff-campus-manager-test.yaml` - Tests Campus Manager dashboard
- `staff-rector-test.yaml` - Tests Rector dashboard  
- `staff-warden-test.yaml` - Tests Warden dashboard (with tabs)
- `staff-guard-test.yaml` - Tests Security Guard dashboard
- `staff-hk-supervisor-test.yaml` - Tests HK Supervisor dashboard
- `staff-rm-supervisor-test.yaml` - Tests RM Supervisor dashboard
- `staff-laundry-manager-test.yaml` - Tests Laundry Manager dashboard
- `staff-sports-manager-test.yaml` - Tests Sports Manager dashboard

#### Comprehensive Tests
- `staff-app-comprehensive.yaml` - Tests all 8 roles sequentially
- `staff-app-smoke-test.yaml` - Updated to use Campus Manager

### 4. Test Scripts
- `run-all-staff-role-tests.sh` - Runs all individual role tests
- `run-maestro-all.sh` - Updated to run complete test suite

## Test Credentials

All staff test users use OTP `123456`:

| Role | Phone Number | Dashboard |
|------|--------------|-----------|
| Campus Manager | 8888888888 | Gate Pass, Students, Complaints, Reports |
| Rector | 8888888889 | Student Reports, Attendance, Approvals |
| Warden | 8888888890 | Dashboard, Attendance, Checklist, Requests (tabs) |
| Security Guard | 8888888891 | Gate Operations, QR Scanner, Manual Entry |
| HK Supervisor | 8888888892 | Housekeeping, Cleaning, Maintenance |
| RM Supervisor | 8888888893 | Room Allocation, Transfer, Vacancy |
| Laundry Manager | 8888888894 | Laundry Operations, Item Tracking |
| Sports Manager | 8888888895 | Daily Checklist, Facilities |

## Running Tests

### Run All Role Tests
```bash
cd mobile
bash run-all-staff-role-tests.sh
```

### Run Comprehensive Test
```bash
cd mobile
maestro test maestro/staff-app-comprehensive.yaml
```

### Run Individual Role Test
```bash
cd mobile
maestro test maestro/staff-campus-manager-test.yaml
```

## Build Status

✅ All builds successful
✅ No lint errors
✅ All icon changes compiled successfully
✅ Test users properly configured

## Next Steps

1. Deploy to device and run comprehensive Maestro tests
2. Verify all dashboards render with new Ionicons
3. Test offline functionality for each role
4. Run end-to-end smoke tests for critical flows

## Files Modified

### Core Files
- `mobile/src/store/auth.store.ts` - Added test users and role mapping
- `mobile/src/navigation/RootNavigator.tsx` - Already configured for dev tenant

### Dashboard Files (Icon Updates)
- `mobile/src/screens/staff/HKSupervisorDashboard.tsx`
- `mobile/src/screens/staff/RMSupervisorDashboard.tsx`
- `mobile/src/screens/staff/LaundryManagerDashboard.tsx`
- `mobile/src/screens/staff/SportsManagerDashboard.tsx`
- `mobile/src/screens/staff/GuardDashboard.tsx`
- `mobile/src/screens/staff/RectorDashboard.tsx`

### Test Files Created
- `mobile/maestro/staff-campus-manager-test.yaml`
- `mobile/maestro/staff-rector-test.yaml`
- `mobile/maestro/staff-warden-test.yaml`
- `mobile/maestro/staff-guard-test.yaml`
- `mobile/maestro/staff-hk-supervisor-test.yaml`
- `mobile/maestro/staff-rm-supervisor-test.yaml`
- `mobile/maestro/staff-laundry-manager-test.yaml`
- `mobile/maestro/staff-sports-manager-test.yaml`

### Test Scripts
- `mobile/run-all-staff-role-tests.sh`
- `mobile/run-maestro-all.sh` (updated)

## Notes

- All emoji icons have been replaced with Ionicons for better consistency
- Icon containers styled with colored backgrounds for visual distinction
- Role-based test users properly configured with correct role mappings
- Comprehensive test logs in and out of each role to verify navigation

