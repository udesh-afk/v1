<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SportsFacility extends Model
{
    use HasFactory;

    protected $fillable = [
        // 'tenant_id', // REMOVED - automatic isolation
        'hostel_id',
        'name',
        'type',
        'open_time',
        'close_time',
        'capacity',
        'is_active',
        'rules',
        'description',
    ];

    protected $casts = [
        'open_time' => 'datetime:H:i',
        'close_time' => 'datetime:H:i',
        'is_active' => 'boolean',
        'capacity' => 'integer',
        'rules' => 'array',
    ];

    /**
     * Get the tenant this facility belongs to.
     * With database-per-tenant, tenant context is automatic.
     */
    public function tenant(): ?\App\Models\Tenant
    {
        return tenancy()->tenant;
    }

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(FacilityBooking::class, 'facility_id');
    }

    public function activeBookings(): HasMany
    {
        return $this->hasMany(FacilityBooking::class, 'facility_id')
            ->where('status', 'active');
    }

    public function upcomingBookings(): HasMany
    {
        return $this->hasMany(FacilityBooking::class, 'facility_id')
            ->where('start_at', '>', now())
            ->where('status', 'active')
            ->orderBy('start_at');
    }

    /**
     * Check if the facility is available for a given time slot
     */
    public function isAvailable($startTime, $endTime): bool
    {
        return !$this->bookings()
            ->where('status', 'active')
            ->where(function ($query) use ($startTime, $endTime) {
                $query->whereBetween('start_at', [$startTime, $endTime])
                      ->orWhereBetween('end_at', [$startTime, $endTime])
                      ->orWhere(function ($q) use ($startTime, $endTime) {
                          $q->where('start_at', '<=', $startTime)
                            ->where('end_at', '>=', $endTime);
                      });
            })
            ->exists();
    }

    /**
     * Get available time slots for a given date
     */
    public function getAvailableSlots($date, int $durationMinutes = 60): array
    {
        $facilityOpen = $date->setTime($this->open_time->hour, $this->open_time->minute);
        $facilityClose = $date->setTime($this->close_time->hour, $this->close_time->minute);

        $slots = [];
        $current = clone $facilityOpen;

        while ($current->addMinutes($durationMinutes) <= $facilityClose) {
            $slotStart = clone $current;
            $slotEnd = clone $current;

            if ($this->isAvailable($slotStart, $slotEnd)) {
                $slots[] = [
                    'start' => $slotStart->format('H:i'),
                    'end' => $slotEnd->format('H:i'),
                ];
            }
        }

        return $slots;
    }
}
