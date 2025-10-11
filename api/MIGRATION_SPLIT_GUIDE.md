# Migration Split Guide

This document explains which migrations belong in the central database vs tenant databases.

## CENTRAL DATABASE Migrations (Keep in database/migrations/)

These migrations run ONCE on the central database:

### Already Correct:
- `2019_09_15_000010_create_tenants_table.php` - Central tenant registry
- `2019_09_15_000020_create_domains_table.php` - Subdomain mappings
- `2020_05_15_000010_create_tenant_user_impersonation_tokens_table.php` - Impersonation
- `0001_01_01_000001_create_cache_table.php` - Central cache
- `0001_01_01_000002_create_jobs_table.php` - Central job queue
- `2025_09_26_201519_create_tenants_legacy_table.php` - Legacy tenants (for migration)

## TENANT DATABASE Migrations (Move to database/migrations/tenant/)

These migrations run on EACH tenant's database (REMOVE tenant_id columns!):

### Business Data Tables:
- `0001_01_01_000000_create_users_table.php` ✅ Already copied
- `2025_09_26_202626_create_campuses_table.php` - Campus management
- `2025_09_26_202632_create_hostels_table.php` - Hostel management
- `2025_09_26_203735_create_students_table.php` - Student records
- `2025_09_27_100336_create_permission_tables.php` - Spatie permissions (tenant-specific roles)
- `2025_09_27_102517_create_personal_access_tokens_table.php` - API tokens
- `2025_09_27_115102_add_password_to_users_table.php` - User password field
- `2025_09_27_123347_create_rooms_table.php` - Room management
- `2025_09_27_123526_create_room_beds_table.php` - Bed allocation
- `2025_09_27_123551_create_room_allocations_table.php` - Student room assignments
- `2025_09_27_123650_create_room_blocks_table.php` - Room blocks/floors
- `2025_09_27_123956_create_room_blocked_beds_table.php` - Blocked beds
- `2025_09_28_000001_create_onboarding_wizards_table.php` - Onboarding state
- `2025_09_28_020000_create_import_jobs_table.php` - Import tracking
- `2025_10_07_144941_create_tenant_settings_table.php` - Tenant-specific settings

### OutPass Module:
- `2025_09_26_200101_create_out_passes_table.php`
- `2025_09_27_101751_add_decision_fields_to_out_passes_table.php`
- `2025_09_27_111617_create_out_pass_histories_table.php`
- `2025_09_27_112203_create_out_pass_exports_table.php`
- `2025_09_27_122639_add_timeline_fields_to_out_pass_histories.php`

### Gate Module:
- `2025_09_29_000000_create_gate_entries_table.php`
- `2025_09_29_010000_add_client_reference_to_gate_entries_table.php`
- `2025_10_01_123723_add_gate_mvp_fields_to_gate_entries_table.php`
- `2025_10_01_124908_create_gate_devices_table.php`
- `2025_10_01_152000_create_guest_visits_table.php`
- `2025_10_08_131539_create_gate_duty_handovers_table.php`

### Attendance Module:
- `2025_09_29_020000_create_attendance_tables.php`
- `2025_10_07_123903_create_attendance_sessions_table.php`

### Laundry Module:
- `2025_09_29_030000_create_laundry_tables.php`
- `2025_10_07_163514_update_laundry_enums_to_match_new_definitions.php`
- `2025_10_08_130844_add_laundry_request_enhancements.php`
- `2025_10_08_131140_add_laundry_request_enhancements.php`

### Sports Module:
- `2025_09_29_040000_create_sports_tables.php`
- `2025_10_07_170507_update_sports_tables_to_match_new_definitions.php`

### Notices Module:
- `2025_09_29_050000_create_notices_table.php`
- `2025_10_08_125748_create_notice_attachments_table.php`

### Checklists Module:
- `2025_09_29_093420_create_checklist_templates_table.php`
- `2025_09_29_093421_create_checklist_instances_table.php`
- `2025_09_29_093422_create_checklist_items_table.php`
- `2025_09_29_185839_create_checklist_job_events_table.php`
- `2025_09_29_190506_add_review_fields_to_checklist_instances.php`

### Tickets Module:
- `2025_10_01_190000_create_tickets_table.php`
- `2025_10_06_000001_add_attachment_to_ticket_comments.php`
- `2025_10_01_190001_create_ticket_comments_table.php`

### Payments Module:
- `2025_10_06_000100_create_payments_table.php`
- `2025_01_15_000001_add_razorpay_fields_to_payments_table.php`
- `2025_01_15_000002_align_attendance_foreign_keys.php`

### Staff & Reports:
- `2025_10_06_000001_create_push_device_tokens_table.php`
- `2025_10_06_231017_create_staff_assignments_table.php`
- `2025_10_06_231021_create_reports_table.php`
- `2025_10_06_231024_add_role_hint_to_users_table.php`
- `2025_10_07_151045_add_unique_constraint_to_students_table.php`

### Attachments & Files:
- `2025_10_08_130143_create_attachments_table.php`

### Audit & Compliance:
- `2025_10_09_000001_create_webhook_logs_table.php`
- `2025_10_09_000002_create_audit_logs_table.php`
- `2025_10_09_000003_create_product_events_table.php`
- `2025_10_09_000004_create_export_jobs_table.php`
- `2025_10_09_000005_create_incidents_table.php`
- `2025_10_09_000006_create_visitor_tables.php`

## Migration Actions Required:

For EACH tenant migration, you must:

1. **Copy** the file from `database/migrations/` to `database/migrations/tenant/`
2. **Remove** `tenant_id` foreign key constraint
3. **Remove** `tenant_id` from all indexes
4. **Update** comments to indicate it runs on tenant database
5. **Keep** the original in `database/migrations/` for now (backward compatibility)

## Automated Migration Script:

Run this command to move migrations programmatically (we'll create this command):

```bash
php artisan tenancy:prepare-migrations
```

This will:
- Copy all tenant migrations to tenant directory
- Strip out tenant_id columns
- Update foreign keys
- Generate migration mapping

