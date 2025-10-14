<?php

use App\Models\OnboardingWizard;
use App\Models\User;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\ReadyCheckService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OnboardingWizardV2Test extends TestCase
{
    use RefreshDatabase;

    private OnboardingWizardService $wizardService;
    private ReadyCheckService $readyCheckService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->wizardService = new OnboardingWizardService();
        $this->readyCheckService = new ReadyCheckService();
    }

    public function test_creates_onboarding_wizard_with_v2_payload_structure(): void
    {
        $wizard = $this->wizardService->start([
            'tenant' => [
                'name' => 'Test University',
                'subdomain' => 'testuni',
                'code' => 'TESTUNI',
                'rector_name' => 'Dr. John Doe',
                'rector_phone' => '9876543210',
                'address' => [
                    'street' => '123 Main St',
                    'city' => 'Test City',
                    'state' => 'Test State',
                    'pincode' => '123456',
                    'country' => 'India',
                ],
                'contact' => [
                    'name' => 'Jane Smith',
                    'phone' => '9876543211',
                    'email' => 'jane@testuni.edu',
                ],
                'addons' => [
                    'security' => true,
                    'sports' => false,
                    'laundry' => true,
                ],
            ],
            'campus' => [
                'name' => 'Main Campus',
                'code' => 'MAIN',
            ],
            'hostel' => [
                'name' => 'Test Hostel',
                'code' => 'TESTHSTL',
                'gender_mode' => 'Coed',
                'location' => 'North Campus Block A',
                'address' => [
                    'street' => '456 Hostel Rd',
                    'city' => 'Test City',
                    'state' => 'Test State',
                    'pincode' => '123456',
                    'country' => 'India',
                ],
            ],
            'hostel_config' => [
                'floors' => [
                    [
                        'number' => 1,
                        'rooms' => 10,
                        'room_type' => 'Double',
                    ],
                    [
                        'number' => 2,
                        'rooms' => 8,
                        'room_type' => 'Single',
                    ],
                ],
                'amenities' => ['wifi', 'gym', 'laundry'],
                'modules' => ['attendance_module', 'laundry_module'],
            ],
            'staff' => [
                [
                    'name' => 'Rector User',
                    'phone' => '9876543212',
                    'role' => 'Rector',
                    'campus_id' => 1,
                    'hostel_ids' => [1],
                    'password' => 'password123',
                ],
                [
                    'name' => 'Campus Manager',
                    'phone' => '9876543213',
                    'role' => 'Campus Manager',
                    'campus_id' => 1,
                    'hostel_ids' => [1],
                    'password' => 'password456',
                ],
            ],
        ]);

        $this->assertInstanceOf(OnboardingWizard::class, $wizard);
        $this->assertEquals('draft', $wizard->status);

        $payload = $wizard->payload;
        $this->assertArrayHasKey('tenant', $payload);
        $this->assertArrayHasKey('campus', $payload);
        $this->assertArrayHasKey('hostel', $payload);
        $this->assertArrayHasKey('hostel_config', $payload);
        $this->assertArrayHasKey('staff', $payload);

        // Test ready checks
        $checks = $this->readyCheckService->evaluate($wizard);
        $this->assertArrayHasKey('staff_planned', $checks);
        $this->assertArrayHasKey('staff_provisioned', $checks);
        $this->assertArrayHasKey('rector_present', $checks);
        $this->assertArrayHasKey('campus_manager_present', $checks);
        $this->assertArrayHasKey('hostel_configured', $checks);
        $this->assertArrayHasKey('rooms_configured', $checks);
        $this->assertArrayHasKey('amenities_assigned', $checks);
        $this->assertArrayHasKey('modules_assigned', $checks);
    }

    public function test_provisioning_creates_tenant_and_related_entities(): void
    {
        // Create a wizard with complete payload
        $wizard = $this->wizardService->start([
            'tenant' => [
                'name' => 'Test University',
                'subdomain' => 'testuni',
                'code' => 'TESTUNI',
                'rector_name' => 'Dr. John Doe',
                'rector_phone' => '9876543210',
                'address' => [
                    'street' => '123 Main St',
                    'city' => 'Test City',
                    'state' => 'Test State',
                    'pincode' => '123456',
                    'country' => 'India',
                ],
                'contact' => [
                    'name' => 'Jane Smith',
                    'phone' => '9876543211',
                    'email' => 'jane@testuni.edu',
                ],
                'addons' => [
                    'security' => true,
                    'sports' => false,
                    'laundry' => true,
                ],
            ],
            'campus' => [
                'name' => 'Main Campus',
                'code' => 'MAIN',
            ],
            'hostel' => [
                'name' => 'Test Hostel',
                'code' => 'TESTHSTL',
                'gender_mode' => 'Coed',
                'location' => 'North Campus Block A',
                'address' => [
                    'street' => '456 Hostel Rd',
                    'city' => 'Test City',
                    'state' => 'Test State',
                    'pincode' => '123456',
                    'country' => 'India',
                ],
            ],
            'hostel_config' => [
                'floors' => [
                    [
                        'number' => 1,
                        'rooms' => 5,
                        'room_type' => 'Double',
                    ],
                ],
                'amenities' => ['wifi'],
                'modules' => ['attendance_module'],
            ],
            'staff' => [
                [
                    'name' => 'Rector User',
                    'phone' => '9876543212',
                    'role' => 'Rector',
                    'campus_id' => 1,
                    'hostel_ids' => [1],
                    'password' => 'password123',
                ],
            ],
        ]);

        // Provision the wizard
        $provisionedWizard = $this->wizardService->provision($wizard);

        $this->assertEquals('completed', $provisionedWizard->status);
        $this->assertNotNull($provisionedWizard->tenant_id);
        $this->assertNotNull($provisionedWizard->completed_at);

        // Check that ready checks are all true
        $checks = $provisionedWizard->ready_checks;
        $this->assertTrue($checks['rector_present']);
        $this->assertTrue($checks['campus_manager_present']);
        $this->assertTrue($checks['hostel_configured']);
        $this->assertTrue($checks['staff_provisioned']);
        $this->assertTrue($checks['rooms_configured']);
        $this->assertTrue($checks['amenities_assigned']);
        $this->assertTrue($checks['modules_assigned']);

        // Check summary
        $summary = $provisionedWizard->summary;
        $this->assertArrayHasKey('tenant', $summary);
        $this->assertArrayHasKey('campus', $summary);
        $this->assertArrayHasKey('hostel', $summary);
        $this->assertArrayHasKey('rooms_created', $summary);
        $this->assertArrayHasKey('amenities_count', $summary);
        $this->assertArrayHasKey('modules_count', $summary);

        $this->assertEquals(5, $summary['rooms_created']);
        $this->assertEquals(1, $summary['amenities_count']);
        $this->assertEquals(1, $summary['modules_count']);
    }

    public function test_provisioning_is_idempotent(): void
    {
        // Create a wizard
        $wizard = $this->wizardService->start([
            'tenant' => [
                'name' => 'Test University',
                'subdomain' => 'testuni2',
                'code' => 'TESTUNI2',
            ],
            'campus' => [
                'name' => 'Main Campus',
                'code' => 'MAIN',
            ],
            'hostel' => [
                'name' => 'Test Hostel',
                'code' => 'TESTHSTL',
                'gender_mode' => 'Coed',
            ],
            'hostel_config' => [
                'floors' => [
                    [
                        'number' => 1,
                        'rooms' => 2,
                        'room_type' => 'Single',
                    ],
                ],
            ],
            'staff' => [],
        ]);

        // Provision twice
        $provisionedWizard1 = $this->wizardService->provision($wizard);
        $provisionedWizard2 = $this->wizardService->provision($wizard);

        // Should return the same completed wizard
        $this->assertEquals($provisionedWizard1->id, $provisionedWizard2->id);
        $this->assertEquals('completed', $provisionedWizard2->status);
    }

    public function test_provisioning_creates_subdomain_for_tenant(): void
    {
        // Create wizard with custom subdomain
        $wizard = $this->wizardService->start([
            'tenant' => [
                'name' => 'JNU College',
                'subdomain' => 'jnu-college',
                'rector_name' => 'Dr. Jane Doe',
                'rector_phone' => '9876543210',
            ],
            'campus' => [
                'name' => 'Main Campus',
            ],
            'hostel' => [
                'name' => 'Boys Hostel',
                'gender_mode' => 'Male',
                'address' => [
                    'street' => '123 Test St',
                    'city' => 'Test City',
                    'state' => 'Test State',
                    'pincode' => '123456',
                ],
            ],
            'hostel_config' => [
                'floors' => [
                    [
                        'number' => 1,
                        'rooms' => 3,
                        'room_type' => 'Double',
                    ],
                ],
            ],
            'staff' => [],
        ]);

        // Provision the wizard
        $provisionedWizard = $this->wizardService->provision($wizard);

        $this->assertEquals('completed', $provisionedWizard->status);
        $this->assertNotNull($provisionedWizard->tenant_id);

        // Verify tenant was created
        $tenant = \App\Models\Tenant::find($provisionedWizard->tenant_id);
        $this->assertNotNull($tenant);
        $this->assertEquals('JNU College', $tenant->name);

        // Verify domain was created
        $domains = $tenant->domains;
        $this->assertCount(1, $domains);
        $this->assertEquals('jnu-college.localhost', $domains->first()->domain);
    }
}
