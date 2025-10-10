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
     * Get the tenant this model belongs to.
     * With database-per-tenant, tenant context is automatic.
     */
    public function tenant(): ?\App\Models\Tenant
    {
        return tenancy()->tenant;
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class);
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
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
