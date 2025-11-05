<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Student Model (Single Shared Database)
 * 
 * Stored in central database with tenant_id scoping.
 * Tenant isolation is enforced via TenantScope global scope and PostgreSQL RLS.
 */
class Student extends Model
{
    use HasFactory;
    use Traits\TenantScoped;

    protected $fillable = [
        'tenant_id',
        'user_id',
        'hostel_id',
        'map_student_id',
        'student_uid',
        'roll_no',
        'program',
        'year_of_study',
        'admission_year',
        'guardian',
        'medical_notes',
        'correspondence_address',
        // Payment tracking fields (simplified - no Razorpay)
        'hostel_fee_paid',
        'payment_mode',
        'payment_amount',
        'payment_date',
        'payment_reference',
        'payment_notes',
    ];

    protected $casts = [
        'guardian' => 'encrypted:array', // PII - encrypted at rest
        'medical_notes' => 'encrypted:array', // PHI - encrypted at rest
        'correspondence_address' => 'array',
        'hostel_fee_paid' => 'boolean',
        'payment_amount' => 'decimal:2',
        'payment_date' => 'date',
    ];

    /**
     * Get the tenant this student belongs to.
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class, 'tenant_id', 'id');
    }

    public function user(): BelongsTo
    {
        // All data is in single shared database now
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class);
    }

    public function roomAllocations(): HasMany
    {
        return $this->hasMany(RoomAllocation::class, 'student_id', 'user_id');
    }
}
