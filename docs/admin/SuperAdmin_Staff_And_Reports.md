# Super Admin Staff Management & Reports

This document describes the Super Admin capabilities for staff lifecycle management, dashboard analytics, and comprehensive reporting in the MAP-HMS system.

## Overview

The Super Admin module provides enterprise-grade staff management and reporting capabilities, including:

- **Staff Creation & Role Assignment**: Create staff users and assign them to specific hostels
- **Hostel Assignment Management**: Control which hostels staff can access
- **Comprehensive Dashboard**: 10 key performance indicators with real-time data
- **Advanced Reporting**: 10 CSV reports with filtering and async generation
- **Token Security**: Automatic token revocation on role/assignment changes

## Feature Flags

All Super Admin features are controlled by feature flags:

```bash
# Enable staff management
FEATURE_SUPER_ADMIN_STAFF_MGMT=true

# Enable reports
FEATURE_SUPER_ADMIN_REPORTS=true
```

When flags are disabled, existing functionality remains unchanged.

## Production Runbook

### 1. Initial Deployment

```bash
# Enable features
export FEATURE_SUPER_ADMIN_STAFF_MGMT=true
export FEATURE_SUPER_ADMIN_REPORTS=true

# Clear caches
php artisan config:clear
php artisan cache:clear

# Run migrations
php artisan migrate --force

# Backfill existing staff assignments
php artisan db:seed --class=StaffAssignmentBackfillSeeder --force

# Start queue worker for reports
php artisan queue:work --daemon
```

### 2. Queue Management

**Development:**
```bash
# Start queue worker
php artisan queue:work --daemon

# Or use the provided script
./scripts/queue-worker.sh
```

**Production (PM2):**
```bash
# Install PM2
npm install -g pm2

# Start services
pm2 start ecosystem.config.js

# Monitor
pm2 status
pm2 logs map-hms-queue
```

### 3. Rollback (Instant)

If issues arise, disable features instantly:

```bash
# Disable features
export FEATURE_SUPER_ADMIN_STAFF_MGMT=false
export FEATURE_SUPER_ADMIN_REPORTS=false

# Clear caches
php artisan config:clear
php artisan cache:clear

# All new UI disappears; legacy flows continue unchanged
```

### 4. Monitoring

**Health Checks:**
```bash
# System health
curl http://localhost:8001/healthz

# Queue status
php artisan queue:monitor

# Report generation status
php artisan tinker
>>> \App\Models\Report::where('status', 'running')->count()
```

**Logs:**
```bash
# Application logs
tail -f storage/logs/laravel.log

# Queue logs (if using PM2)
pm2 logs map-hms-queue
```

## Staff Management

### Creating Staff Users

1. Navigate to **Admin Panel** → **Staff Users**
2. Click **Create Staff User**
3. Fill in required fields:
   - **Name**: Full name
   - **Email**: Login email
   - **Phone**: Contact number
   - **Password**: Initial password (can be reset later)
   - **Role**: Select from Guard, Warden, Supervisor, Admin
   - **Assigned Hostels**: Select one or more hostels

### Role Assignment

Staff users can be assigned the following roles:

- **Guard**: Gate operations, visitor management
- **Warden**: Attendance management, student oversight
- **Supervisor**: Housekeeping, maintenance supervision
- **Admin**: Campus-level administration

### Hostel Assignments

Staff users can be assigned to specific hostels:

- **Multiple Hostels**: Staff can be assigned to multiple hostels
- **Backward Compatibility**: Users without assignments see all tenant hostels
- **Dynamic Scoping**: All API endpoints respect hostel assignments

### Token Security

When staff roles or hostel assignments change:

- All existing API tokens are automatically revoked
- Staff must re-authenticate to continue using the system
- Ensures security when access permissions change

## Dashboard Analytics

The Super Admin dashboard provides 10 key performance indicators:

### 1. Total Hostels
Number of hostels across the tenant

### 2. Beds Utilization
Percentage of beds currently occupied

### 3. Available Beds
Number of beds ready for allocation

### 4. OutPasses Today
- Total outpasses created today
- Approved vs pending breakdown

### 5. Late Returns Today
Number of students who haven't returned on time

### 6. Open Tickets by Priority
- P1 (Critical): High-priority issues
- P2 (High): Important issues  
- P3 (Normal): Standard issues

### 7. SLA Breached Tickets
Number of tickets past their SLA deadline

### 8. Attendance Closure (7d)
Percentage of attendance sessions closed in last 7 days

### 9. Checklist On-Time (7d)
Percentage of checklists completed on time in last 7 days

### 10. Device Health
- Active devices (seen in last 10 minutes)
- Stale devices (not seen recently)

### Charts

- **Tickets by Priority**: Doughnut chart showing ticket distribution
- **Attendance Closure Trend**: Line chart showing 7-day closure rates

## Reports System

### Available Reports

#### Working Reports (6)

1. **Hostel Performance**
   - Bed utilization, outpasses, tickets
   - Average ticket resolution time

2. **Attendance Compliance**
   - Session closure rates, timing analysis
   - Compliance metrics by hostel

3. **Tickets SLA Aging**
   - Priority breakdown, status analysis
   - SLA breach identification

4. **OutPasses Late Returns**
   - Student tracking, compliance monitoring
   - Late return analysis

5. **Visitors Log**
   - Guest visit records, duration tracking
   - Check-in/out patterns

6. **Device Health**
   - Gate device status, uptime monitoring
   - Network connectivity analysis

#### Stubbed Reports (4)

- Student Attendance Summary
- Room Utilization
- Staff Performance  
- Financial Summary

### Generating Reports

1. Navigate to **Admin Panel** → **Reports**
2. Select report type from dropdown
3. Choose date range (max 90 days)
4. Optionally filter by specific hostel
5. Click **Generate Report**
6. Report is queued for async generation
7. Download when status shows "Done"

### Report Features

- **Async Generation**: Large reports don't block the UI
- **CSV Format**: Easy to import into Excel/Google Sheets
- **Tenant Scoping**: All data filtered by tenant
- **Hostel Filtering**: Optional hostel-specific reports
- **Date Range Limits**: Maximum 90 days to prevent performance issues
- **Secure Downloads**: Tenant-scoped access control

## API Integration

### Hostel Scoping

All API endpoints now respect staff hostel assignments:

```php
// Before: Hardcoded logic
if ($user->hasRole('Guard')) {
    return Hostel::where('tenant_id', $user->tenant_id)->pluck('id');
}

// After: Centralized scoping
$hostelIds = HostelScope::idsFor($user);
```

### Backward Compatibility

- Users without explicit assignments see all tenant hostels
- Existing functionality remains unchanged
- Gradual migration path for existing deployments

## Security Considerations

### Access Control

- **Super Admin Only**: All features restricted to Super Admin role
- **Tenant Isolation**: All data scoped to user's tenant
- **Feature Flags**: Can be disabled without code changes

### Token Management

- **Automatic Revocation**: Tokens revoked on permission changes
- **Event-Driven**: Uses Laravel events for clean separation
- **Audit Trail**: All changes logged for compliance

### Data Privacy

- **PII Redaction**: Sensitive data redacted from logs
- **Tenant Isolation**: No cross-tenant data access
- **Role-Based Access**: Granular permission control

## Troubleshooting

### Common Issues

1. **Dashboard Not Loading**
   - Check feature flag: `FEATURE_SUPER_ADMIN_STAFF_MGMT=true`
   - Verify user has Super Admin role
   - Clear cache: `php artisan cache:clear`

2. **Reports Not Generating**
   - Check queue worker is running: `php artisan queue:work`
   - Verify feature flag: `FEATURE_SUPER_ADMIN_REPORTS=true`
   - Check storage permissions

3. **Staff Can't Access Hostels**
   - Verify hostel assignments in Staff Users
   - Check HostelScope helper is working
   - Clear application cache

### Performance Optimization

- **KPI Caching**: Dashboard metrics cached for 5 minutes
- **Report Streaming**: Large reports stream to prevent memory issues
- **Database Indexing**: Optimized queries for large datasets

## Migration Guide

### Existing Deployments

1. **Run Migrations**: `php artisan migrate`
2. **Enable Feature Flags**: Set environment variables
3. **Create Super Admin**: Assign Super Admin role to existing user
4. **Test Features**: Verify dashboard and reports work
5. **Gradual Rollout**: Enable for specific tenants first

### Data Migration

- **Staff Assignments**: Use backfill seeder for existing staff
- **Role Updates**: Update existing users with role_hint field
- **Token Cleanup**: Revoke existing tokens if needed

## Future Enhancements

### Planned Features

- **Advanced Analytics**: Machine learning insights
- **Custom Reports**: User-defined report templates
- **Real-time Notifications**: Push notifications for KPIs
- **Mobile Dashboard**: Native mobile app integration

### API Extensions

- **GraphQL Support**: More flexible data querying
- **Webhook Integration**: Real-time data synchronization
- **Third-party Integrations**: External system connectivity

## Support

For technical support or feature requests:

- **Documentation**: Check this guide and API documentation
- **Issues**: Report bugs via GitHub issues
- **Community**: Join the developer community forum

---

*Last updated: October 2024*
*Version: 1.0*
