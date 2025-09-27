<?php

namespace Database\Factories;

use App\Models\AttendanceLog;
use App\Models\AttendanceSession;
use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AttendanceLog>
 */
class AttendanceLogFactory extends Factory
{
    protected $model = AttendanceLog::class;

    public function definition(): array
    {
        return [
            'attendance_session_id' => AttendanceSession::factory(),
            'tenant_id' => Tenant::factory(),
            'student_id' => Student::factory(),
            'status' => $this->faker->randomElement(['present', 'absent', 'late', 'excused']),
            'marked_at' => now(),
        ];
    }
}
