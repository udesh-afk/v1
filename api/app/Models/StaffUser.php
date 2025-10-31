<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class StaffUser extends User
{
    use HasFactory;

    protected $table = 'users';

    /**
     * Scope to only staff users (non-students)
     */
    public function scopeStaff($query)
    {
        return $query->where('kind', '!=', 'student');
    }
    
    /**
     * Relationship to tenant (central DB - stancl/tenancy)
     * Note: For Super Admin viewing in central panel, uses BelongsTo relationship
     */
    public function tenantRelation()
    {
        return $this->belongsTo(Tenant::class, 'tenant_id');
    }
}
