<?php

namespace Database\Factories;

use App\Domain\Attendance\Models\AttendanceSession;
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
        $hostel = \App\Models\Hostel::factory()->create(['tenant_id' => $tenant->id]);
        
        return [
            'tenant_id' => $tenant->id,
            'hostel_id' => $hostel->id,
            'name' => $this->faker->sentence(3),
            'kind' => $this->faker->randomElement(['roll_call', 'event', 'night_check']),
            'scheduled_at' => now()->addHour(),
            'status' => 'scheduled',
        ];
    }
}
