<?php

declare(strict_types=1);

use App\Models\OnboardingWizard;
use App\Models\Tenant;
use App\Services\Onboarding\OnboardingWizardService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('provisions tenant campus hostel and staff', function (): void {
    $wizard = OnboardingWizard::factory()->create([
        'payload' => [
            'tenant' => ['name' => 'Zenith University', 'code' => 'ZENITH'],
            'campus' => ['name' => 'North Campus', 'code' => 'NORTH'],
            'hostel' => ['name' => 'Aurora Hostel', 'code' => 'AURORA', 'gender_mode' => 'Female'],
            'staff' => [
                'rector' => ['phone' => '+911234567890'],
                'campus_manager' => ['phone' => '+919876543210'],
            ],
        ],
    ]);

    $service = new OnboardingWizardService;
    $service->provision($wizard);

    $wizard->refresh();

    expect($wizard->status)->toBe('completed');

    $tenant = Tenant::query()->firstWhere('code', 'ZENITH');
    expect($tenant)->not()->toBeNull();
    expect($tenant->campuses()->where('code', 'NORTH')->exists())->toBeTrue();
    expect($tenant->hostels()->where('code', 'AURORA')->exists())->toBeTrue();
    expect($tenant->users()->where('phone', '+911234567890')->exists())->toBeTrue();
});
