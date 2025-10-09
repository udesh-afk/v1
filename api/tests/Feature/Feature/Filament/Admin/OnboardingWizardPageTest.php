<?php

declare(strict_types=1);

use App\Filament\Pages\Admin\OnboardingWizard;
use App\Models\OnboardingWizard as WizardModel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    Role::findOrCreate('Super Admin');
});

function actAsSuperAdminForOnboarding(): User
{
    $user = User::factory()->create();
    $user->assignRole('Super Admin');
    Livewire::actingAs($user);

    return $user;
}

it('allows super admin to save wizard payload', function (): void {
    actAsSuperAdminForOnboarding();

    Livewire::test(OnboardingWizard::class)
        ->set('tenant', ['name' => 'Acme University', 'code' => 'ACMEU'])
        ->set('campus', ['name' => 'Main Campus', 'code' => 'MAIN'])
        ->set('hostel', ['name' => 'Maple Hostel', 'code' => 'HSTL1', 'gender_mode' => 'Coed'])
        ->set('staff', [
            'rector' => ['phone' => '+911234567890'],
            'campus_manager' => ['phone' => '+919876543210'],
        ])
        ->call('save');

    $wizard = WizardModel::query()->first();

    expect($wizard)->not()->toBeNull()
        ->and($wizard->payload['tenant']['name'])->toBe('Acme University')
        ->and($wizard->ready_checks)->toBeArray();
});

it('prevents provisioning without payload completeness', function (): void {
    actAsSuperAdminForOnboarding();

    Livewire::test(OnboardingWizard::class)
        ->callAction('provision')
        ->assertActionDisabled('provision');
});

it('hides page from non super admin navigation', function (): void {
    $user = User::factory()->campusManager()->create();
    Role::findOrCreate('Campus Manager');
    $user->assignRole('Campus Manager');
    Livewire::actingAs($user);

    expect(OnboardingWizard::shouldRegisterNavigation())->toBeFalse();
});
