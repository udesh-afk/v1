<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Student Model (Tenant Database)
 * 
 * Stored in tenant database - automatic isolation by database.
 * NO tenant_id needed with database-per-tenant architecture.
 */
class Student extends Model
{
    use HasFactory;

    /**
     * Students are in tenant databases when tenancy is initialized.
     * The connection is automatically set by the tenancy middleware.
     */

    protected $fillable = [
        //
        // 'tenant_id', // REMOVED - automatic isolation
// REMOVED - automatic isolation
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
     * With database-per-tenant, tenant context is automatic.
     */
    public function tenant(): ?\App\Models\Tenant
    {
        return tenancy()->tenant;
    }

    public function user(): BelongsTo
    {
        // Cross-database relationship: Student (tenant DB) -> User (central DB)
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    /**
     * Get the user from central database manually
     * This method is used when we need to bypass the relationship
     */
    public function getUserFromCentral()
    {
        return User::on('pgsql')->where('id', $this->user_id)->first();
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
