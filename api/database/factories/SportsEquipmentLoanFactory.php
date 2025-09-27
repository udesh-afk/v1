<?php

namespace Database\Factories;

use App\Models\SportsEquipmentLoan;
use App\Models\Student;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SportsEquipmentLoan>
 */
class SportsEquipmentLoanFactory extends Factory
{
    protected $model = SportsEquipmentLoan::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'student_id' => Student::factory(),
            'item_name' => $this->faker->randomElement(['Football', 'Racquet', 'Jersey']),
            'checked_out_at' => now(),
        ];
    }
}
