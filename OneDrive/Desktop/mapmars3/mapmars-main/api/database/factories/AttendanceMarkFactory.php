<?php

namespace Database\Factories;

use App\Domain\Attendance\Models\AttendanceMark;
use App\Domain\Attendance\Models\AttendanceSession;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AttendanceMark>
 */
class AttendanceMarkFactory extends Factory
{
    protected $model = AttendanceMark::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'attendance_session_id' => AttendanceSession::factory(),
            'student_id' => User::factory(),
            'status' => $this->faker->randomElement(['present', 'absent', 'late', 'excused']),
            'marked_at' => now(),
            'marked_by' => User::factory(),
        ];
    }
}
