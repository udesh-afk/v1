<?php

namespace Database\Factories;

use App\Models\Campus;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Campus>
 */
class CampusFactory extends Factory
{
    protected $model = Campus::class;

    public function definition(): array
    {
        // Campus exists in tenant database - no tenant_id needed
        return [
            'code' => strtoupper($this->faker->unique()->lexify('CMP???')),
            'name' => $this->faker->company.' Campus',
            'address' => [
                'line1' => $this->faker->streetAddress(),
                'city' => $this->faker->city(),
                'state' => $this->faker->stateAbbr(),
                'pincode' => $this->faker->postcode(),
            ],
        ];
    }
}
