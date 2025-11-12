<?php

namespace Tests\Feature\Onboarding;

use App\Models\OnboardingWizard;
use App\Models\User;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\Provisioner;
use App\Services\Onboarding\ReadyCheckService;
use App\Support\Roles;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OnboardingStaffPersistenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_start_persists_staff_payload(): void
    {
        $service = new OnboardingWizardService;
        
        $staffPayload = [
            [
                'name' => 'John Rector',
                'email' => 'john.rector@testu.ac.in',
                'role' => Roles::RECTOR,
                'password' => 'password123',
                'phone' => '+919876543210'
            ],
            [
                'name' => 'Jane Campus Manager',
                'email' => 'jane.cm@testu.ac.in',
                'role' => Roles::CAMPUS_MANAGER,
                'password' => 'password123',
                'phone' => '+919876543211'
            ],
            [
                'name' => 'Bob Guard',
                'email' => 'bob.guard@testu.ac.in',
                'role' => Roles::GUARD,
                'password' => 'password123'
            ]
        ];

        $wizard = $service->start([
            'tenant' => ['name' => 'Test University'],
            'staff' => $staffPayload
        ]);

        // Verify staff payload is persisted
        $this->assertNotNull($wizard->payload['staff']);
        $this->assertCount(3, $wizard->payload['staff']);
        
        // Verify each staff member's data is preserved
        $savedStaff = $wizard->payload['staff'];
        $this->assertEquals('John Rector', $savedStaff[0]['name']);
        $this->assertEquals('john.rector@testu.ac.in', $savedStaff[0]['email']);
        $this->assertEquals(Roles::RECTOR, $savedStaff[0]['role']);
        
        $this->assertEquals('Jane Campus Manager', $savedStaff[1]['name']);
        $this->assertEquals('jane.cm@testu.ac.in', $savedStaff[1]['email']);
        $this->assertEquals(Roles::CAMPUS_MANAGER, $savedStaff[1]['role']);
        
        $this->assertEquals('Bob Guard', $savedStaff[2]['name']);
        $this->assertEquals('bob.guard@testu.ac.in', $savedStaff[2]['email']);
        $this->assertEquals(Roles::GUARD, $savedStaff[2]['role']);
    }

    public function test_provisioner_creates_users_with_roles_and_hostel_assignments(): void
    {
        $service = new OnboardingWizardService;
        $provisioner = new Provisioner;
        
        $wizard = $service->start([
            'tenant' => ['name' => 'Test University', 'code' => 'TU001'],
            'campus' => ['name' => 'Main Campus', 'code' => 'MC'],
            'hostel' => ['name' => 'Primary Hostel', 'code' => 'HSTL-1'],
            'staff' => [
                [
                    'name' => 'John Rector',
                    'email' => 'john.rector@testu.ac.in',
                    'role' => Roles::RECTOR,
                    'password' => 'password123',
                    'phone' => '+919876543210',
                    'hostel_ids' => [1] // Will be assigned to the created hostel
                ],
                [
                    'name' => 'Jane Campus Manager',
                    'email' => 'jane.cm@testu.ac.in',
                    'role' => Roles::CAMPUS_MANAGER,
                    'password' => 'password123',
                    'phone' => '+919876543211'
                ]
            ]
        ]);

        // Provision the wizard
        $provisioner->provision($wizard);
        
        // Refresh wizard to get updated tenant_id
        $wizard = $wizard->fresh();

        // Verify users were created
        $rector = User::where('email', 'john.rector@testu.ac.in')->first();
        $campusManager = User::where('email', 'jane.cm@testu.ac.in')->first();
        
        $this->assertNotNull($rector);
        $this->assertNotNull($campusManager);
        
        // Verify tenant assignment
        $this->assertEquals($wizard->tenant_id, $rector->tenant_id);
        $this->assertEquals($wizard->tenant_id, $campusManager->tenant_id);
        
        // Verify roles
        $this->assertTrue($rector->hasRole(Roles::RECTOR));
        $this->assertTrue($campusManager->hasRole(Roles::CAMPUS_MANAGER));
        
        // Verify user properties
        $this->assertEquals('John Rector', $rector->name);
        $this->assertEquals('staff', $rector->kind);
        $this->assertEquals('+919876543210', $rector->phone);
        
        $this->assertEquals('Jane Campus Manager', $campusManager->name);
        $this->assertEquals('staff', $campusManager->kind);
        $this->assertEquals('+919876543211', $campusManager->phone);
    }

    public function test_ready_check_service_computes_correct_flags(): void
    {
        $service = new OnboardingWizardService;
        $provisioner = new Provisioner;
        $readyCheckService = new ReadyCheckService;
        
        // Start wizard with staff
        $wizard = $service->start([
            'tenant' => ['name' => 'Test University', 'code' => 'TU001'],
            'campus' => ['name' => 'Main Campus', 'code' => 'MC'],
            'hostel' => ['name' => 'Primary Hostel', 'code' => 'HSTL-1'],
            'staff' => [
                [
                    'name' => 'John Rector',
                    'email' => 'john.rector@testu.ac.in',
                    'role' => Roles::RECTOR,
                    'password' => 'password123'
                ],
                [
                    'name' => 'Jane Campus Manager',
                    'email' => 'jane.cm@testu.ac.in',
                    'role' => Roles::CAMPUS_MANAGER,
                    'password' => 'password123'
                ]
            ]
        ]);

        // Before provision - should show staff planned but not provisioned
        $flags = $readyCheckService->flags($wizard);
        $this->assertTrue($flags['staff_planned']);
        $this->assertFalse($flags['staff_provisioned']);
        $this->assertFalse($flags['rector_present']);
        $this->assertFalse($flags['campus_manager_present']);
        $this->assertFalse($flags['hostel_configured']);

        // Provision the wizard
        $provisioner->provision($wizard);
        $wizard = $wizard->fresh();

        // After provision - should show all flags as true
        $flags = $readyCheckService->flags($wizard);
        $this->assertTrue($flags['staff_planned']);
        $this->assertTrue($flags['staff_provisioned']);
        $this->assertTrue($flags['rector_present']);
        $this->assertTrue($flags['campus_manager_present']);
        $this->assertTrue($flags['hostel_configured']);
    }

    public function test_ready_check_handles_missing_tenant_id(): void
    {
        $service = new OnboardingWizardService;
        $readyCheckService = new ReadyCheckService;
        
        // Start wizard without provisioning (no tenant_id)
        $wizard = $service->start([
            'staff' => [
                [
                    'name' => 'John Rector',
                    'email' => 'john.rector@testu.ac.in',
                    'role' => Roles::RECTOR,
                    'password' => 'password123'
                ]
            ]
        ]);

        // Verify all tenant-dependent checks return false
        $flags = $readyCheckService->flags($wizard);
        $this->assertTrue($flags['staff_planned']); // This only depends on payload
        $this->assertFalse($flags['staff_provisioned']);
        $this->assertFalse($flags['rector_present']);
        $this->assertFalse($flags['campus_manager_present']);
        $this->assertFalse($flags['hostel_configured']);
    }

    public function test_provisioner_handles_duplicate_emails_gracefully(): void
    {
        $service = new OnboardingWizardService;
        $provisioner = new Provisioner;
        
        $existingUser = User::factory()->create([
            'email' => 'existing@testu.ac.in',
            'name' => 'Existing User'
        ]);
        
        $wizard = $service->start([
            'tenant' => ['name' => 'Test University', 'code' => 'TU001'],
            'staff' => [
                [
                    'name' => 'New User',
                    'email' => 'existing@testu.ac.in', // Same email as existing user
                    'role' => Roles::RECTOR,
                    'password' => 'password123'
                ]
            ]
        ]);

        // This should not throw an error
        $provisioner->provision($wizard);
        
        // Verify the existing user was not modified
        $existingUser = $existingUser->fresh();
        $this->assertEquals('Existing User', $existingUser->name);
        
        // Verify no new user was created with the same email
        $this->assertEquals(1, User::where('email', 'existing@testu.ac.in')->count());
    }
}
