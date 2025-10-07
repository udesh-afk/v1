<?php

declare(strict_types=1);

use App\Models\OnboardingWizard;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    Role::findOrCreate('Super Admin');
});

function actingAsSuperAdmin(): User
{
    $user = User::factory()->create();
    $user->assignRole('Super Admin');

    Sanctum::actingAs($user);

    return $user;
}

it('creates onboarding wizard', function (): void {
    actingAsSuperAdmin();

    $payload = [
        'tenant' => ['name' => 'Sample University'],
    ];

    $response = $this->postJson('/api/v1/onboarding/wizards', $payload);

    $response->assertCreated();
    $data = $response->json('data');

    expect($data['status'])->toBe('draft');
});

it('evaluates ready check and persists result', function (): void {
    actingAsSuperAdmin();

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

    $response = $this->postJson("/api/v1/onboarding/wizards/{$wizard->id}/ready-check");

    $response->assertOk();

    $wizard->refresh();

    // Before provisioning, staff_planned should be true but others should be false
    expect($wizard->ready_checks['staff_planned'])->toBeTrue()
        ->and($wizard->ready_checks['staff_provisioned'])->toBeFalse()
        ->and($wizard->ready_checks['rector_present'])->toBeFalse()
        ->and($wizard->ready_checks['campus_manager_present'])->toBeFalse()
        ->and($wizard->ready_checks['hostel_configured'])->toBeFalse();
});

it('returns completion summary after provision', function (): void {
    actingAsSuperAdmin();

    $wizard = OnboardingWizard::factory()->create([
        'payload' => [
            'tenant' => ['name' => 'Summit College'],
            'campus' => ['name' => 'Main'],
            'hostel' => ['name' => 'Elm Hostel'],
            'staff' => [
                'rector' => ['phone' => '+910000000001'],
                'campus_manager' => ['phone' => '+910000000002'],
            ],
        ],
    ]);

    $provisioned = app(App\Services\Onboarding\OnboardingWizardService::class)->provision($wizard);

    expect($provisioned->status)->toBe('completed')
        ->and($provisioned->summary['tenant']['name'])->toBe('Summit College');
});
