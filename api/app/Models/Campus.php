<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Campus Model (Tenant Database)
 * 
 * Stored in tenant database - automatic isolation by database.
 * NO tenant_id needed with database-per-tenant architecture.
 */
class Campus extends Model
{
    use HasFactory;

    protected $fillable = [
        //
        // 'tenant_id', // REMOVED - automatic isolation
// REMOVED - automatic isolation
        'code',
        'name',
        'address',
    ];

    protected $casts = [
        'address' => 'array',
    ];

    /**
     * Get the tenant this campus belongs to.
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

    public function hostels(): HasMany
    {
        return $this->hasMany(Hostel::class);
    }
}
