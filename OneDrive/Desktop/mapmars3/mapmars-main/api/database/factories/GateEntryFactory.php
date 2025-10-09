<?php

namespace Database\Factories;

use App\Models\GateEntry;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<GateEntry>
 */
class GateEntryFactory extends Factory
{
    protected $model = GateEntry::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'event' => $this->faker->randomElement(['entry', 'exit']),
            'occurred_at' => now(),
            'source' => 'mobile',
            'notes' => $this->faker->optional()->sentence(),
            'metadata' => ['device_id' => Str::uuid()->toString()],
        ];
    }
}
