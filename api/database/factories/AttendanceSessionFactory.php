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
        return [
            'tenant_id' => Tenant::factory(),
            'name' => $this->faker->sentence(3),
            'kind' => $this->faker->randomElement(['roll_call', 'event', 'night_check']),
            'scheduled_at' => now()->addHour(),
            'status' => 'scheduled',
        ];
    }
}
