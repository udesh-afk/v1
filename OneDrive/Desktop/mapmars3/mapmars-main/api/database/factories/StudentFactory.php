<?php

namespace Database\Factories;

use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Student>
 */
class StudentFactory extends Factory
{
    protected $model = Student::class;

    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'user_id' => User::factory(),
            'map_student_id' => 'STD-'.Str::upper($this->faker->unique()->lexify('??????')),
            'student_uid' => $this->faker->unique()->uuid(),
            'roll_no' => $this->faker->optional()->numerify('RN###'),
            'program' => $this->faker->optional()->randomElement(['B.Tech', 'MBA', 'BSc']),
            'year_of_study' => $this->faker->optional()->numberBetween(1, 4),
            'admission_year' => $this->faker->optional()->numberBetween(2018, 2025),
            'guardian' => [
                'name' => $this->faker->name(),
                'phone' => $this->faker->e164PhoneNumber(),
            ],
            'medical_notes' => [],
            'correspondence_address' => [
                'line1' => $this->faker->streetAddress(),
                'city' => $this->faker->city(),
            ],
        ];
    }

    public function forTenant(int $tenantId): self
    {
        return $this->state(fn (): array => ['tenant_id' => $tenantId]);
    }

    public function makeUser(string $name, ?string $phone = null): User
    {
        // Get tenant_id from the current factory state
        $tenantId = $this->definition()['tenant_id'] ?? null;
        
        // If no tenant_id in state, create a new tenant
        if (!$tenantId) {
            $tenantId = Tenant::factory()->create()->id;
        }
        
        return User::factory()->create([
            'tenant_id' => $tenantId,
            'name' => $name,
            'phone' => $phone ?? '+91987654' . rand(1000, 9999), // Generate valid phone number
            'kind' => 'student',
        ]);
    }
}
