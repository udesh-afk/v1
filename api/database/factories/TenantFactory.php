<?php

namespace Database\Factories;

use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Tenant>
 */
class TenantFactory extends Factory
{
    protected $model = Tenant::class;

    public function definition(): array
    {
        return [
            'code' => strtoupper($this->faker->unique()->lexify('TEN???')),
            'name' => $this->faker->company,
            'addon_security' => false,
            'addon_sports' => false,
            'addon_laundry' => false,
            'settings' => [],
        ];
    }
}
