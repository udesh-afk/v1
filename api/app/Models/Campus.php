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
     * With database-per-tenant, tenant context is automatic.
     */
    public function tenant(): ?\App\Models\Tenant
    {
        return tenancy()->tenant;
    }

    public function hostels(): HasMany
    {
        return $this->hasMany(Hostel::class);
    }
}
