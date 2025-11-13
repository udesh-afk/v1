<?php

namespace Database\Factories;

use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Tenant>
 */
class TenantFactory extends Factory
{
    protected $model = Tenant::class;

    public function definition(): array
    {
        return [
            'code' => sprintf('TEN%03d', $this->faker->unique()->numberBetween(1, 999)),
            'name' => 'Tenant '.$this->faker->unique()->numberBetween(1000, 9999),
            'addon_security' => false,
            'addon_sports' => false,
            'addon_laundry' => false,
            'settings' => [],
        ];
    }

    /**
     * Configure the factory to create a domain after tenant creation
     */
    public function configure(): static
    {
        return $this->afterCreating(function (Tenant $tenant) {
            // Generate subdomain from tenant code (lowercase, sanitized)
            $subdomain = Str::slug(strtolower($tenant->code));
            
            // Create domain for tenant
            $domain = env('APP_ENV') === 'local' 
                ? $subdomain . '.localhost'
                : $subdomain . '.' . config('app.domain', 'doceframework.com');
            
            $tenant->domains()->create([
                'domain' => $domain,
            ]);
        });
    }
}
