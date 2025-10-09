<?php

namespace Database\Factories\Domain\OutPass;

use App\Enums\OutPassStatus;
use App\Enums\OutPassType;
use App\Models\Domain\OutPass\OutPass;
use App\Models\Hostel;
use App\Models\Student;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OutPass>
 */
class OutPassFactory extends Factory
{
    protected $model = OutPass::class;

    public function definition(): array
    {
        $requestedAt = $this->faker->dateTimeBetween('-1 day', 'now');

        return [
            'tenant_id' => Tenant::factory(),
            'student_id' => Student::factory(),
            'hostel_id' => Hostel::factory(),
            'reason' => OutPassType::NORMAL,
            'overnight' => $this->faker->boolean,
            'status' => OutPassStatus::PENDING,
            'requested_at' => $requestedAt,
            'decided_at' => null,
            'valid_until' => $this->faker->dateTimeBetween('now', '+1 day'),
            'note' => $this->faker->sentence,
            'idempotency_key' => $this->faker->uuid,
        ];
    }
}
