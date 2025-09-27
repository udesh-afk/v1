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
                'rector' => true,
                'campus_manager' => true,
            ],
            'hostel' => ['name' => 'Maple Hostel'],
        ],
    ]);

    $service = new ReadyCheckService;
    $result = $service->evaluate($wizard);

    expect($result['rector_present'])->toBeTrue()
        ->and($result['campus_manager_present'])->toBeTrue()
        ->and($result['hostel_configured'])->toBeTrue();
});
