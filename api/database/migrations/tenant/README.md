# Tenant Migrations

These migrations run on each tenant's database, NOT on the central database.

When a new tenant is created, these migrations are automatically run on their dedicated database.

## Tables in Tenant Database (WITHOUT tenant_id):
- users
- campuses
- hostels
- students
- rooms
- room_beds
- room_allocations
- out_passes
- gate_entries
- attendance_sessions
- tickets
- notices
- laundry_requests
- sports_bookings
- payments
- ... all business data tables

## Tables in Central Database (WITH tenant metadata):
- tenants (UUID, code, name, addon settings)
- domains (subdomain mappings)
- tenant_user_impersonation_tokens

## Migration Commands:
```bash
# Run migrations on ALL tenant databases
php artisan tenants:migrate

# Run migrations on specific tenant
php artisan tenants:migrate --tenants={tenant_id}

# Rollback tenant migrations
php artisan tenants:rollback
```

