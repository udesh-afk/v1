<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Hostel extends Model
{
    use HasFactory;

    protected $fillable = [
        // 'tenant_id', // REMOVED - automatic isolation
        'campus_id',
        'code',
        'name',
        'gender_mode',
        'location',
        'address',
        'curfew_time',
        'overnight_enabled',
        'visiting_start',
        'visiting_end',
        'settings',
    ];

    protected $casts = [
        'overnight_enabled' => 'boolean',
        'settings' => 'array',
        'address' => 'array',
    ];

    /**
     * Get the tenant this hostel belongs to.
     * 
     * Note: This relationship works in CENTRAL database context (Super Admin panel).
     * In tenant database context, tenant is implicit.
     */
    public function tenant()
    {
        // If we're in tenant context, return the current tenant
        if (tenancy()->initialized) {
            return tenancy()->tenant;
        }
        
        // Otherwise, use Eloquent relationship (central database)
        return $this->belongsTo(Tenant::class, 'tenant_id', 'id');
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class);
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class);
    }

    public function staff()
    {
        return $this->belongsToMany(\App\Models\User::class, 'staff_assignments')
            ->wherePivotNull('revoked_at');
    }

    public function amenities()
    {
        return $this->belongsToMany(\App\Models\Amenity::class, 'hostel_amenities');
    }

    public function modules()
    {
        return $this->hasMany(\App\Models\HostelModule::class);
    }
}
