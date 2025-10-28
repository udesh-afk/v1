<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Model;

/**
 * StudentView Model
 * 
 * Read-only model for Super Admin to view all students across all tenants.
 * Queries the CENTRAL database where legacy tenant data is stored.
 */
class StudentView extends Model
{
    protected $connection = null; // Use default connection (pgsql in production, sqlite in local)
    protected $table = 'students';
    
    public $timestamps = true;
    
    protected $fillable = [
        'tenant_id',
        'user_id',
        'hostel_id',
        'registration_number',
        'room_number',
        'profile',
    ];
    
    protected $casts = [
        'profile' => 'array',
    ];
    
    /**
     * Relationship to tenant (central DB - stancl/tenancy)
     */
    public function tenant()
    {
        return $this->belongsTo(\App\Models\Tenant::class, 'tenant_id');
    }
    
    /**
     * Relationship to hostel in central DB
     */
    public function hostel()
    {
        return $this->belongsTo(HostelView::class, 'hostel_id');
    }
    
    /**
     * Relationship to user in central DB
     */
    public function user()
    {
        return $this->belongsTo(\App\Models\User::class, 'user_id');
    }
}

