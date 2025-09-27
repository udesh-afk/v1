<?php

namespace Database\Factories;

use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected $model = User::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'phone' => $this->faker->unique()->e164PhoneNumber(),
            'name' => $this->faker->name(),
            'email' => $this->faker->unique()->safeEmail(),
            'kind' => 'Student',
            'archived' => false,
            'archived_at' => null,
        ];
    }

    public function student(): static
    {
        return $this->state(fn (): array => ['kind' => 'Student'])
            ->afterCreating(function (User $user): void {
                Student::factory()->create([
                    'tenant_id' => $user->tenant_id,
                    'user_id' => $user->id,
                ]);
            });
    }

    public function rector(): static
    {
        return $this->state(fn (): array => ['kind' => 'Rector']);
    }

    public function campusManager(): static
    {
        return $this->state(fn (): array => ['kind' => 'CampusManager']);
    }
}
