<?php

declare(strict_types=1);

use App\Models\OnboardingWizard;
use App\Services\Onboarding\ReadyCheckService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('evaluates ready checks from payload', function (): void {
    $wizard = OnboardingWizard::factory()->create([
        'payload' => [
            'staff' => [
                [
                    'name' => 'Test Rector',
                    'email' => 'rector@test.com',
                    'role' => 'Rector',
                    'password' => 'password123'
                ],
                [
                    'name' => 'Test Campus Manager',
                    'email' => 'cm@test.com',
                    'role' => 'Campus Manager',
                    'password' => 'password123'
                ]
            ],
            'hostel' => ['name' => 'Maple Hostel'],
        ],
    ]);

    $service = new ReadyCheckService;
    $result = $service->evaluate($wizard);

    // Before provisioning, only staff_planned should be true
    expect($result['staff_planned'])->toBeTrue()
        ->and($result['staff_provisioned'])->toBeFalse()
        ->and($result['rector_present'])->toBeFalse()
        ->and($result['campus_manager_present'])->toBeFalse()
        ->and($result['hostel_configured'])->toBeFalse();
});
