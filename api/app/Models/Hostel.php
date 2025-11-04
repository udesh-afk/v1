<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Hostel Model (Single Shared Database)
 * 
 * Stored in central database with tenant_id scoping.
 * Tenant isolation is enforced via TenantScope global scope and PostgreSQL RLS.
 */
class Hostel extends Model
{
    use HasFactory;
    use Traits\TenantScoped;

    protected $fillable = [
        'tenant_id',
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
     */
    public function tenant()
    {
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
