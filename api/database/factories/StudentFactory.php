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
            //  // REMOVED - automatic isolation by database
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

    // forTenant method removed - automatic isolation by database

    public function makeUser(string $name, ?string $phone = null): User
    {
        // Get current tenant from tenancy context
        $tenant = tenancy()->tenant;
        
        // If no tenant context, create a new tenant
        if (!$tenant) {
            $tenant = Tenant::factory()->create();
        }
        
        return User::factory()->create([
                        'name' => $name,
            'phone' => $phone ?? '+91987654' . rand(1000, 9999), // Generate valid phone number
            'kind' => 'student',
        ]);
    }
}
