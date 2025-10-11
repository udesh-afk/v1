<?php

namespace App\Console\Commands;

use App\Services\Onboarding\OnboardingWizardService;
use Illuminate\Console\Command;

class TestOnboardingWizard extends Command
{
    protected $signature = 'test:onboarding-wizard 
                            {--clean : Clean up test tenant before provisioning}';

    protected $description = 'Manually test the Onboarding Wizard v2 provisioning';

    public function handle(OnboardingWizardService $wizardService): int
    {
        $this->info('🚀 Testing Onboarding Wizard v2');
        $this->newLine();

        // Step 1: Cleanup if requested
        if ($this->option('clean')) {
            $this->warn('Cleaning up existing test-manual tenant...');
            $tenant = \App\Models\Tenant::where('code', 'TUM')->first();
            if ($tenant) {
                // PostgreSQL: Drop tenant database
                try {
                    $tenant->database()->manager()->deleteDatabase($tenant);
                } catch (\Exception $e) {
                    // Database might not exist, that's okay
                }
                try {
                    $tenant->forceDelete();
                } catch (\Exception $e) {
                    $this->warn('Could not delete tenant: ' . $e->getMessage());
                }
            }
            $this->info('✓ Cleanup complete');
            $this->newLine();
        }

        // Step 2: Prepare payload
        $this->info('📝 Preparing test payload...');
        
        $payload = [
            'tenant' => [
                'name' => 'Test University Manual',
                'logo' => 'branding/logos/test-manual-logo.png',
                'rector' => [
                    'name' => 'Dr. Manual Rector',
                    'phone' => '9876543210',
                ],
                'contact' => [
                    'name' => 'Admin Contact',
                    'phone' => '9876543211',
                    'email' => 'admin@test-manual.edu',
                ],
                'address' => [
                    'street' => '123 Test Street',
                    'city' => 'Delhi',
                    'state' => 'Delhi',
                    'pincode' => '110001',
                    'country' => 'India',
                ],
                'addons' => ['security', 'sports'],
            ],
            'campus' => [
                'name' => 'Manual Test Campus',
                'address' => [
                    'street' => '456 Campus Road',
                    'city' => 'Delhi',
                    'state' => 'Delhi',
                    'pincode' => '110001',
                    'country' => 'India',
                ],
            ],
            'hostel' => [
                'name' => 'Victory Hostel Manual',
                'gender_mode' => 'boys',
                'location' => 'North Block',
                'address' => [
                    'street' => 'Hostel Lane',
                    'city' => 'Delhi',
                    'state' => 'Delhi',
                    'pincode' => '110001',
                    'country' => 'India',
                ],
                'curfew_time' => '22:00',
                'overnight_enabled' => true,
                'visiting_start_time' => '09:00',
                'visiting_end_time' => '18:00',
            ],
            'hostel_config' => [
                'floors' => [
                    ['number' => 1, 'rooms' => 10, 'room_type' => 'Single'],
                    ['number' => 2, 'rooms' => 12, 'room_type' => 'Double'],
                ],
                'amenities' => [1, 2, 3], // WiFi, Gym, Laundry
                'modules' => ['security', 'sports'],
            ],
            'staff' => [
                [
                    'name' => 'Campus Manager Test',
                    'mobile' => '9111111111',
                    'username' => 'test_campus_mgr',
                    'password' => 'password123',
                    'role' => 'Campus Manager',
                    'gender' => 'male',
                    'dob' => '15-01-1985',
                    'id_type' => 'Aadhaar',
                    'id_number' => '123456789012',
                    'address' => [
                        'street' => 'Staff Quarter 1',
                        'city' => 'Delhi',
                        'pincode' => '110001',
                    ],
                    'status' => 'Active',
                    'date_of_joining' => '01-01-2024',
                    'emergency_contact_name' => 'Emergency Contact',
                    'emergency_contact_phone' => '9222222222',
                ],
            ],
        ];

        $this->info('✓ Payload prepared');
        $this->newLine();

        // Step 3: Create wizard
        $this->info('⚙️  Creating wizard record...');
        $wizard = $wizardService->start($payload);
        $this->info('✓ Wizard created (ID: ' . $wizard->id . ')');
        $this->newLine();

        // Step 4: Provision
        $this->info('⚙️  Provisioning tenant...');
        $this->newLine();

        try {
            $wizard = $wizardService->provision($wizard);
            $result = $wizard->summary;

            $this->info('🎉 PROVISIONING SUCCESSFUL!');
            $this->newLine();

            // Display results in a table
            $this->table(
                ['Component', 'Value'],
                [
                    ['Tenant Name', $result['tenant']['name']],
                    ['Tenant Code', $result['tenant']['code']],
                    ['Campus Name', $result['campus']['name']],
                    ['Campus Code', $result['campus']['code']],
                    ['Hostel Name', $result['hostel']['name']],
                    ['Hostel Code', $result['hostel']['code']],
                    ['Rooms Created', $result['rooms_created']],
                    ['Staff Provisioned', $result['staff_provisioned'] ?? 0],
                ]
            );

            $this->newLine();
            $this->info('Code Generation Examples:');
            $this->line('  • "Test University Manual" → ' . $result['tenant']['code']);
            $this->line('  • "Manual Test Campus" → ' . $result['campus']['code']);
            $this->line('  • "Victory Hostel Manual" → ' . $result['hostel']['code']);

            $this->newLine();
            $this->info('✅ All onboarding wizard logic is working correctly!');
            
            return self::SUCCESS;

        } catch (\Exception $e) {
            $this->error('❌ PROVISIONING FAILED');
            $this->newLine();
            $this->error('Error: ' . $e->getMessage());
            $this->line('File: ' . $e->getFile() . ':' . $e->getLine());
            $this->newLine();
            
            if ($this->option('verbose')) {
                $this->line($e->getTraceAsString());
            }

            return self::FAILURE;
        }
    }
}

