<?php

namespace Database\Factories\Domain\Attendance\Models;

use App\Domain\Attendance\Models\AttendanceSession;
use App\Models\Hostel;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AttendanceSession>
 */
class AttendanceSessionFactory extends Factory
{
    protected $model = AttendanceSession::class;

    public function definition(): array
    {
        $tenant = Tenant::factory()->create();
        $hostel = Hostel::factory()->create(['tenant_id' => $tenant->id]);

        return [
            'tenant_id' => $tenant->id,
            'campus_id' => $hostel->campus_id,
            'hostel_id' => $hostel->id,
            'name' => 'Night Check - ' . $hostel->name,
            'kind' => 'night_check',
            'scheduled_at' => now(),
            'status' => 'Open',
            'metadata' => [
                'open_at' => now()->subHour()->toISOString(),
                'close_at' => now()->addHour()->toISOString(),
                'session_date' => now()->toDateString(),
            ],
        ];
    }
}
