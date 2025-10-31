<?php

namespace Database\Factories;

use App\Models\Campus;
use App\Models\Hostel;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Hostel>
 */
class HostelFactory extends Factory
{
    protected $model = Hostel::class;

    public function definition(): array
    {
        // Hostel exists in tenant database - no tenant_id needed
        return [
            'campus_id' => Campus::factory(),
            'code' => strtoupper($this->faker->unique()->lexify('HST???')),
            'name' => $this->faker->company.' Hostel',
            'gender_mode' => $this->faker->randomElement(['Male', 'Female', 'Coed']),
            'curfew_time' => '22:00:00',
            'overnight_enabled' => false,
            'visiting_start' => '16:00:00',
            'visiting_end' => '19:00:00',
            'settings' => [],
        ];
    }
}
