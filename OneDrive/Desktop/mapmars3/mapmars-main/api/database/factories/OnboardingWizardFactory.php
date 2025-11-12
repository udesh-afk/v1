<?php

namespace Database\Factories;

use App\Models\OnboardingWizard;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OnboardingWizard>
 */
class OnboardingWizardFactory extends Factory
{
    protected $model = OnboardingWizard::class;

    public function definition(): array
    {
        return [
            'tenant_id' => null,
            'status' => 'draft',
            'payload' => [],
            'ready_checks' => [
                'rector_present' => false,
                'campus_manager_present' => false,
                'hostel_configured' => false,
            ],
            'completed_at' => null,
        ];
    }

    public function completed(): self
    {
        return $this->state(fn () => [
            'status' => 'completed',
            'completed_at' => now(),
        ]);
    }

    public function withTenant(): self
    {
        return $this->state(fn () => ['tenant_id' => Tenant::factory()]);
    }
}
