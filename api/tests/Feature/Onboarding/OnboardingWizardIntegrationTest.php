<?php

namespace Tests\Feature\Onboarding;

use App\Models\OnboardingWizard;
use App\Models\User;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\Provisioner;
use App\Services\Onboarding\ReadyCheckService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

/**
 * @group fast
 */
class OnboardingWizardIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_provisions_rector_campus_manager_from_wizard_payload()
    {
        // Create roles first
        Role::firstOrCreate(['name' => 'Rector']);
        Role::firstOrCreate(['name' => 'Campus Manager']);

        $rectorEmail = 'rector' . uniqid() . '@testu.ac.in';
        $cmEmail = 'cm' . uniqid() . '@testu.ac.in';
        
        $payload = [
            'tenant' => ['name' => 'Test U ' . uniqid(), 'code' => 'TU' . uniqid()],
            'campus' => ['name' => 'Main Campus', 'code' => 'MC'],
            'hostel' => ['name' => 'Test Hostel', 'code' => 'TH'],
            'staff' => [
                [
                    'name' => 'Rector One',
                    'email' => $rectorEmail,
                    'role' => 'Rector',
                    'password' => 'password123',
                    'phone' => '+919876543210',
                    'hostel_ids' => [1]
                ],
                [
                    'name' => 'Campus Manager',
                    'email' => $cmEmail,
                    'role' => 'Campus Manager',
                    'password' => 'password123',
                    'phone' => '+919876543211'
                ],
            ],
        ];

        // Start wizard
        $wizard = app(OnboardingWizardService::class)->start($payload);
        
        // Provision
        app(Provisioner::class)->provision($wizard);

        // Check users exist
        expect(User::where('email', $rectorEmail)->exists())->toBeTrue();
        expect(User::where('email', $cmEmail)->exists())->toBeTrue();

        // Check roles assigned
        $rector = User::where('email', $rectorEmail)->first();
        $campusManager = User::where('email', $cmEmail)->first();
        
        expect($rector->hasRole('Rector'))->toBeTrue();
        expect($campusManager->hasRole('Campus Manager'))->toBeTrue();

        // Check ready check service
        $readyCheck = app(ReadyCheckService::class);
        $flags = $readyCheck->flags($wizard);
        
        expect($flags['staff_planned'])->toBeTrue();
        expect($flags['staff_provisioned'])->toBeTrue();
        expect($flags['rector_present'])->toBeTrue();
        expect($flags['campus_manager_present'])->toBeTrue();
        expect($flags['hostel_configured'])->toBeTrue();
    }

    public function test_wizard_persists_staff_in_payload()
    {
        $payload = [
            'tenant' => ['name' => 'Test U'],
            'staff' => [
                [
                    'name' => 'Test Staff',
                    'email' => 'staff@testu.ac.in',
                    'role' => 'Guard',
                    'password' => 'password123'
                ]
            ]
        ];

        $wizard = app(OnboardingWizardService::class)->start($payload);
        
        $savedPayload = $wizard->fresh()->payload;
        expect($savedPayload)->toHaveKey('staff');
        expect($savedPayload['staff'])->toHaveCount(1);
        expect($savedPayload['staff'][0]['email'])->toBe('staff@testu.ac.in');
    }
}
