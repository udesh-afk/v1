<?php

namespace Database\Factories;

use App\Models\Campus;
use App\Models\Hostel;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Room>
 */
class RoomFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'campus_id' => Campus::factory(),
            'hostel_id' => Hostel::factory(),
            'block_code' => $this->faker->optional()->lexify('BL?'),
            'floor_code' => $this->faker->optional()->numerify('F#'),
            'number' => $this->faker->unique()->numerify('10#'),
            'capacity' => 4,
            'is_active' => true,
        ];
    }
}
