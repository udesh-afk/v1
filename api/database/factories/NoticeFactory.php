<?php

namespace Database\Factories;

use App\Models\Notice;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Notice>
 */
class NoticeFactory extends Factory
{
    protected $model = Notice::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'title' => $this->faker->sentence(),
            'body' => $this->faker->paragraph(),
            'status' => 'draft',
            'audience' => 'all_students',
        ];
    }
}
