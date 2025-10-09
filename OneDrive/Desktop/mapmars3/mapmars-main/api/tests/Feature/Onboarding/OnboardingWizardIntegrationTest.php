<?php

namespace Tests\Feature\Onboarding;

use App\Models\OnboardingWizard;
use App\Models\Tenant;
use App\Models\User;
use App\Services\Onboarding\OnboardingWizardService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class OnboardingWizardIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private OnboardingWizardService $wizardService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->wizardService = app(OnboardingWizardService::class);
    }

    public function test_onboarding_wizard_provisions_staff_correctly()
    {
        $staffData = [
            [
                'name' => 'John Rector',
                'email' => 'rector@test.com',
                'role' => 'Rector',
                'password' => 'password123',
                'phone' => '1234567890',
            ],
            [
                'name' => 'Jane Manager',
                'email' => 'manager@test.com',
                'role' => 'Campus Manager',
                'password' => 'password123',
                'phone' => '0987654321',
            ],
        ];

        $wizardData = [
            'tenant' => ['name' => 'Test University', 'code' => 'TEST'],
            'campus' => ['name' => 'Main Campus', 'code' => 'MAIN'],
            'hostel' => ['name' => 'Boys Hostel', 'code' => 'BH1'],
            'staff' => $staffData,
        ];

        // Start wizard
        $wizard = $this->wizardService->start($wizardData);
        $this->assertNotNull($wizard->payload['staff']);

        // Provision wizard
        $completedWizard = $this->wizardService->provision($wizard);

        // Assert wizard is completed with ready checks
        $this->assertEquals('completed', $completedWizard->status);
        $this->assertTrue($completedWizard->ready_checks['rector_present']);
        $this->assertTrue($completedWizard->ready_checks['campus_manager_present']);
        $this->assertTrue($completedWizard->ready_checks['staff_provisioned']);

        // Assert users were created
        $rector = User::where('email', 'rector@test.com')->first();
        $manager = User::where('email', 'manager@test.com')->first();

        $this->assertNotNull($rector);
        $this->assertNotNull($manager);
        $this->assertTrue($rector->hasRole('Rector'));
        $this->assertTrue($manager->hasRole('Campus Manager'));
    }

    public function test_onboarding_wizard_creates_default_staff_if_none_provided()
    {
        $wizardData = [
            'tenant' => ['name' => 'Test University', 'code' => 'TEST'],
            'campus' => ['name' => 'Main Campus', 'code' => 'MAIN'],
            'hostel' => ['name' => 'Boys Hostel', 'code' => 'BH1'],
            'staff' => [], // No staff provided
        ];

        // Start and provision wizard
        $wizard = $this->wizardService->start($wizardData);
        $completedWizard = $this->wizardService->provision($wizard);

        // Assert default staff were created
        $this->assertTrue($completedWizard->ready_checks['rector_present']);
        $this->assertTrue($completedWizard->ready_checks['campus_manager_present']);

        $tenant = Tenant::find($completedWizard->tenant_id);
        $this->assertTrue(User::where('tenant_id', $tenant->id)->whereHas('roles', fn($q) => $q->where('name', 'Rector'))->exists());
        $this->assertTrue(User::where('tenant_id', $tenant->id)->whereHas('roles', fn($q) => $q->where('name', 'Campus Manager'))->exists());
    }

    public function test_onboarding_wizard_is_idempotent()
    {
        $wizardData = [
            'tenant' => ['name' => 'Test University', 'code' => 'TEST'],
            'campus' => ['name' => 'Main Campus', 'code' => 'MAIN'],
            'hostel' => ['name' => 'Boys Hostel', 'code' => 'BH1'],
            'staff' => [
                [
                    'name' => 'John Rector',
                    'email' => 'rector@test.com',
                    'role' => 'Rector',
                    'password' => 'password123',
                ],
            ],
        ];

        // Start and provision wizard
        $wizard = $this->wizardService->start($wizardData);
        $completedWizard = $this->wizardService->provision($wizard);

        // Provision again - should not create duplicate users
        $reProvisionedWizard = $this->wizardService->provision($completedWizard);

        $this->assertEquals($completedWizard->id, $reProvisionedWizard->id);
        $this->assertEquals(1, User::where('email', 'rector@test.com')->count());
    }
}