<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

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

    protected static function booted(): void
    {
        static::creating(function (Student $student): void {
            $tenantId = $student->tenant_id ?? static::resolveTenantId();
            $tenantCode = static::resolveTenantCode();
            $year = now()->format('Y');

            if (empty($student->student_uid)) {
                $student->student_uid = static::generateStudentUid($tenantId, $tenantCode, $year);
            }

            if (empty($student->map_student_id)) {
                $student->map_student_id = static::generateMapStudentId($student->student_uid);
            }
        });

        static::updating(function (Student $student): void {
            if (empty($student->map_student_id) && !empty($student->student_uid)) {
                $student->map_student_id = static::generateMapStudentId($student->student_uid);
            }
        });
    }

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
        'user_id' => 'string', // Ensure user_id is treated as string for type matching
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

    protected static function generateStudentUid(?string $tenantId, string $tenantCode, string $year): string
    {
        $prefix = sprintf('%s-%s', $tenantCode, $year);

        if ($tenantId) {
            $latest = static::withoutGlobalScopes()
                ->where('tenant_id', $tenantId)
                ->where('student_uid', 'like', "{$prefix}-%")
                ->orderByDesc('student_uid')
                ->value('student_uid');

            $next = 1;

            if ($latest) {
                $segments = explode('-', $latest);
                $last = array_pop($segments);
                $next = ((int) $last) + 1;
            }

            return sprintf('%s-%03d', $prefix, $next);
        }

        return sprintf('%s-%s', $prefix, strtoupper(Str::random(4)));
    }

    protected static function generateMapStudentId(string $studentUid): string
    {
        return 'MAP-' . str_replace(' ', '', strtoupper($studentUid));
    }

    protected static function resolveTenantId(): ?string
    {
        if (function_exists('tenant') && tenant()) {
            return tenant()->id;
        }

        if (auth()->check() && auth()->user()->tenant_id) {
            return auth()->user()->tenant_id;
        }

        return null;
    }

    protected static function resolveTenantCode(): string
    {
        if (function_exists('tenant') && tenant()?->code) {
            return strtoupper(tenant()->code);
        }

        if (auth()->check()) {
            $code = optional(auth()->user()->tenant)->code;
            if ($code) {
                return strtoupper($code);
            }
        }

        return 'STD';
    }
}
