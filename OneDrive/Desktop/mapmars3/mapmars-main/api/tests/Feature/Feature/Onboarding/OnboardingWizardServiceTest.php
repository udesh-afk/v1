<?php

declare(strict_types=1);

use App\Models\OnboardingWizard;
use App\Services\Onboarding\OnboardingWizardService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('creates wizard in draft state with defaults', function (): void {
    $service = new OnboardingWizardService;

    $wizard = $service->start([
        'tenant' => ['name' => 'Example University'],
    ]);

    expect($wizard)->toBeInstanceOf(OnboardingWizard::class)
        ->and($wizard->status)->toBe('draft')
        ->and($wizard->payload['tenant']['name'])->toBe('Example University')
        ->and($wizard->ready_checks)->toHaveKeys([
            'rector_present',
            'campus_manager_present',
            'hostel_configured',
        ]);
});
