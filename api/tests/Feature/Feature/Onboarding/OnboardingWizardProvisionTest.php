<?php

declare(strict_types=1);

use App\Models\OnboardingWizard;
use App\Models\Tenant;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\Provisioner;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('provisions tenant campus hostel and staff', function (): void {
    $wizard = OnboardingWizard::factory()->create([
        'payload' => [
            'tenant' => ['name' => 'Zenith University', 'code' => 'ZENITH'],
            'campus' => ['name' => 'North Campus', 'code' => 'NORTH'],
            'hostel' => ['name' => 'Aurora Hostel', 'code' => 'AURORA', 'gender_mode' => 'Female'],
            'staff' => [
                [
                    'name' => 'Test Rector',
                    'email' => 'rector@zenith.edu',
                    'role' => 'Rector',
                    'password' => 'password123',
                    'phone' => '+911234567890'
                ],
                [
                    'name' => 'Test Campus Manager',
                    'email' => 'cm@zenith.edu',
                    'role' => 'Campus Manager',
                    'password' => 'password123',
                    'phone' => '+919876543210'
                ]
            ],
        ],
    ]);

    $provisioner = new Provisioner;
    $provisioner->provision($wizard);

    $wizard->refresh();

    expect($wizard->status)->toBe('completed');

    $tenant = Tenant::query()->firstWhere('code', 'ZENITH');
    expect($tenant)->not()->toBeNull();
    expect($tenant->campuses()->where('code', 'NORTH')->exists())->toBeTrue();
    expect($tenant->hostels()->where('code', 'AURORA')->exists())->toBeTrue();
    
    // Check that users were created
    $users = $tenant->users()->get();
    expect($users)->toHaveCount(2);
    
    // Check that users have the correct emails (more reliable than phone)
    expect($tenant->users()->where('email', 'rector@zenith.edu')->exists())->toBeTrue();
    expect($tenant->users()->where('email', 'cm@zenith.edu')->exists())->toBeTrue();
});
