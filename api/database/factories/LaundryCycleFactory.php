<?php

namespace Database\Factories;

use App\Models\LaundryCycle;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LaundryCycle>
 */
class LaundryCycleFactory extends Factory
{
    protected $model = LaundryCycle::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'machine_label' => 'Machine-'.$this->faker->randomNumber(2),
            'status' => 'scheduled',
        ];
    }
}
