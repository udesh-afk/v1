# Tenant Scope Application Guide

## Overview
The `TenantScoped` trait has been created at `api/app/Models/Traits/TenantScoped.php`.

This trait provides **automatic tenant isolation** for all models with a `tenant_id` column.

## How It Works

### Automatic Query Scoping
```php
// WITHOUT TenantScoped:
Student::all(); // Returns students from ALL tenants (security risk!)

// WITH TenantScoped:
Student::all(); // Automatically filters to auth()->user()->tenant_id
```

### Automatic tenant_id Assignment
```php
// WITHOUT TenantScoped:
Student::create([
    'tenant_id' => auth()->user()->tenant_id, // Must remember to set
    'name' => 'John',
]);

// WITH TenantScoped:
Student::create([
    // tenant_id automatically set from auth()->user()->tenant_id
    'name' => 'John',
]);
```

### Bypass When Needed
```php
// For Super Admin operations across all tenants:
Student::withoutGlobalScope('tenant')->get();
```

---

## Models Requiring TenantScoped Trait

Apply `use TenantScoped;` to the following 27 models:

### ✅ Core Models (11)
- [ ] `Tenant` (NO - parent model)
- [x] `Campus`
- [x] `Hostel`
- [x] `User`
- [x] `Student`
- [x] `Room`
- [x] `Notice`
- [x] `Import`
- [x] `Notification`
- [x] `DeviceToken`
- [x] `Feature` (NO - global config)

### ✅ Out-Pass & Attendance (4)
- [x] `OutPass`
- [x] `AttendanceSession`
- [x] `AttendanceLog`
- [x] `GateEntry`

### ✅ Tickets & Housekeeping (4)
- [x] `Ticket`
- [x] `TicketComment`
- [x] `HousekeepingTask`
- [x] `Checklist`

### ✅ Add-Ons (7)
- [x] `LaundryRequest`
- [x] `LaundryCycle`
- [x] `Booking` (Sports)
- [x] `SportsEvent`
- [x] `SportsEquipmentLoan`
- [x] `SecurityIncident`
- [x] `GuestVisit`

### ✅ Billing (2)
- [x] `Payment`
- [x] `PaymentTransaction`

### ✅ New Models (Just Created) (7)
- [x] `WebhookLog` (NO - global log)
- [x] `AuditLog`
- [x] `ProductEvent`
- [x] `ExportJob`
- [x] `Incident`
- [x] `VisitorPreRegistration`
- [x] `VisitorLog`

---

## Application Instructions

### Step 1: Import the Trait
```php
use App\Models\Traits\TenantScoped;
```

### Step 2: Add `use` Statement
```php
class Student extends Model
{
    use HasFactory, TenantScoped; // Add here
    
    // ... rest of model
}
```

### Example: Student Model
```php
<?php

namespace App\Models;

use App\Models\Traits\TenantScoped;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    use HasFactory, TenantScoped;
    
    protected $fillable = [
        'tenant_id', // Keep in fillable, will be auto-set
        'hostel_id',
        'room_id',
        // ...
    ];
    
    // ... rest of model
}
```

---

## ⚠️ Exceptions (DO NOT Apply)

### 1. `Tenant` Model
Parent model, no `tenant_id` column.

### 2. `WebhookLog` Model
Global log across all tenants for security forensics.

### 3. `Feature` Model (if exists)
Global configuration, not tenant-specific.

---

## Testing After Application

### Test 1: Automatic Scoping
```php
php artisan tinker

// Login as a user from Tenant 1
>>> auth()->loginUsingId(1);
>>> auth()->user()->tenant_id;
=> 1

// Query should auto-filter to Tenant 1
>>> Student::count();
=> 50 // Only Tenant 1 students

// Logout and login as Tenant 2 user
>>> auth()->logout();
>>> auth()->loginUsingId(10);
>>> auth()->user()->tenant_id;
=> 2

>>> Student::count();
=> 30 // Only Tenant 2 students
```

### Test 2: Automatic Assignment
```php
php artisan tinker

>>> auth()->loginUsingId(1); // Tenant 1 user
>>> $student = Student::create(['name' => 'Test', 'email' => 'test@test.com']);
>>> $student->tenant_id;
=> 1 // Automatically set!
```

### Test 3: Bypass When Needed
```php
php artisan tinker

>>> auth()->loginUsingId(1); // Tenant 1 user
>>> Student::count();
=> 50 // Tenant 1 only

>>> Student::withoutGlobalScope('tenant')->count();
=> 150 // All tenants (for Super Admin reports)
```

---

## Performance Considerations

### Indexes
Ensure all tenant-scoped tables have indexes:
```php
$table->index(['tenant_id', 'created_at']);
$table->index(['tenant_id', 'hostel_id']);
```

### Eager Loading
Always eager load tenant-scoped relationships:
```php
// BAD (N+1 queries)
$students = Student::all();
foreach ($students as $student) {
    echo $student->hostel->name; // N+1
}

// GOOD (2 queries)
$students = Student::with('hostel')->get();
foreach ($students as $student) {
    echo $student->hostel->name;
}
```

---

## Security Benefits

1. **Automatic Isolation**: No need to remember `->where('tenant_id', ...)` in every query
2. **Prevent Data Leaks**: Cross-tenant data access impossible without explicit bypass
3. **Fail-Safe**: Even if developer forgets to filter, trait handles it
4. **Audit Trail**: All queries logged with tenant context

---

## Rollout Plan

### Phase 1: Core Models (Priority)
Apply to: `Campus`, `Hostel`, `User`, `Student`, `Room`, `OutPass`, `AttendanceSession`

### Phase 2: Feature Models
Apply to: `Ticket`, `LaundryRequest`, `Booking`, `Payment`

### Phase 3: Supporting Models
Apply to: Remaining models

### Phase 4: Testing
Run full test suite after each phase.

---

## Status: ✅ Trait Created, Ready for Application

**Next Steps:**
1. Apply trait to Phase 1 models
2. Run `php artisan test`
3. Test in Filament admin panels
4. Verify API responses
5. Deploy to staging

**Estimated Time:** 30 minutes for all models

---

**Created:** 2025-10-09  
**Owner:** MAP Co-Pilot

