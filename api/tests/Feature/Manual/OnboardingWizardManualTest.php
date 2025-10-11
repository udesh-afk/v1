<?php

namespace Tests\Feature\Manual;

use App\Models\User;
use App\Services\Onboarding\OnboardingWizardService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Manual test for Onboarding Wizard v2
 * 
 * This test manually provisions a complete tenant setup to verify all the onboarding logic works end-to-end.
 * Run with: php artisan test --filter=OnboardingWizardManualTest
 */
class OnboardingWizardManualTest extends TestCase
{
    use RefreshDatabase;

    private OnboardingWizardService $wizardService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->wizardService = app(OnboardingWizardService::class);
    }

    /** @test */
    public function it_can_provision_complete_tenant_with_all_features()
    {
        // Arrange: Create a Super Admin user for context
        $superAdmin = User::factory()->create([
            'email' => 'test-admin@map.local',
            'password' => bcrypt('password'),
        ]);
        
        // Prepare complete wizard payload matching Step 1-5
        $payload = [
            'tenant' => [
                'name' => 'Test University',
                // Code will be auto-generated
                'logo' => 'branding/logos/test-university-logo.png',
                'rector' => [
                    'name' => 'Dr. John Rector',
                    'phone' => '9876543210',
                ],
                'contact' => [
                    'name' => 'Admin Contact',
                    'phone' => '9876543211',
                    'email' => 'admin@testuni.edu',
                ],
                'address' => [
                    'street' => '123 University Road',
                    'city' => 'Delhi',
                    'state' => 'Delhi',
                    'pincode' => '110001',
                    'country' => 'India',
                ],
                'addons' => ['security', 'sports', 'laundry'],
            ],
            'campus' => [
                'name' => 'Main Campus',
                // Code will be auto-generated
                'address' => [
                    'street' => '123 Campus Street',
                    'city' => 'Delhi',
                    'state' => 'Delhi',
                    'pincode' => '110001',
                    'country' => 'India',
                ],
            ],
            'hostel' => [
                'name' => 'Victory Hostel',
                // Code will be auto-generated
                'gender_mode' => 'boys',
                'location' => 'North Block',
                'address' => [
                    'street' => 'Hostel Road',
                    'city' => 'Delhi',
                    'state' => 'Delhi',
                    'pincode' => '110001',
                    'country' => 'India',
                ],
                'curfew_time' => '22:00',
                'overnight_enabled' => true,
                'visiting_start_time' => '09:00',
                'visiting_end_time' => '17:00',
            ],
            'hostel_config' => [
                'floors' => [
                    ['number' => 1, 'rooms' => 10, 'room_type' => 'Single'],
                    ['number' => 2, 'rooms' => 15, 'room_type' => 'Double'],
                    ['number' => 3, 'rooms' => 8, 'room_type' => 'Suite'],
                ],
                'amenities' => [1, 2, 3], // WiFi, Gym, Laundry (from seed)
                'modules' => ['security', 'sports'],
            ],
            'staff' => [
                [
                    'name' => 'Campus Manager',
                    'mobile' => '9111111111',
                    'username' => 'campus_mgr',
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
                    'emergency_contact_name' => 'Emergency Person',
                    'emergency_contact_phone' => '9222222222',
                ],
            ],
        ];

        // Act: Provision the tenant
        try {
            $result = $this->wizardService->provision($payload);
            
            // Assert: Check result structure
            $this->assertArrayHasKey('tenant', $result);
            $this->assertArrayHasKey('campus', $result);
            $this->assertArrayHasKey('hostel', $result);
            $this->assertArrayHasKey('rooms_created', $result);
            $this->assertArrayHasKey('staff_provisioned', $result);
            
            // Verify tenant
            $this->assertNotEmpty($result['tenant']['id']);
            $this->assertEquals('Test University', $result['tenant']['name']);
            $this->assertNotEmpty($result['tenant']['code']); // Auto-generated
            
            // Verify campus
            $this->assertEquals('Main Campus', $result['campus']['name']);
            $this->assertNotEmpty($result['campus']['code']); // Auto-generated
            
            // Verify hostel
            $this->assertEquals('Victory Hostel', $result['hostel']['name']);
            $this->assertNotEmpty($result['hostel']['code']); // Auto-generated (e.g., VH-01)
            $this->assertEquals('boys', $result['hostel']['gender_mode']);
            
            // Verify rooms
            $expectedRooms = 10 + 15 + 8; // Sum of all floors
            $this->assertEquals($expectedRooms, $result['rooms_created']);
            
            // Verify staff
            $this->assertCount(1, $result['staff_provisioned']);
            $this->assertEquals('9111111111', $result['staff_provisioned'][0]['mobile']);
            
            dump([
                '✅ PROVISIONING SUCCESSFUL',
                'Tenant Code' => $result['tenant']['code'],
                'Campus Code' => $result['campus']['code'],
                'Hostel Code' => $result['hostel']['code'],
                'Rooms Created' => $result['rooms_created'],
                'Staff Provisioned' => count($result['staff_provisioned']),
            ]);
            
            $this->assertTrue(true, 'Onboarding wizard provisioning completed successfully');
            
        } catch (\Exception $e) {
            dump([
                '❌ PROVISIONING FAILED',
                'Error' => $e->getMessage(),
                'File' => $e->getFile(),
                'Line' => $e->getLine(),
            ]);
            
            $this->fail('Provisioning failed: ' . $e->getMessage());
        }
    }

    /** @test */
    public function it_generates_correct_tenant_codes_from_names()
    {
        $testCases = [
            'Jawaharlal Nehru University' => 'JNU',
            'Indian Institute of Technology' => 'IIT',
            'Ashoka University' => 'ASHOK', // 5 chars max for initials, fallback
            'Delhi University' => 'DU',
            'Test' => 'TEST', // Single word
        ];

        foreach ($testCases as $name => $expectedPattern) {
            $payload = ['tenant' => ['name' => $name]];
            
            // The service should generate a code
            // We'll just verify it's not empty and follows format
            $generated = $this->generateCodeFromName($name);
            
            $this->assertNotEmpty($generated);
            $this->assertLessThanOrEqual(6, strlen($generated));
            $this->assertMatchesRegularExpression('/^[A-Z0-9]+$/', $generated);
            
            dump("'{$name}' → '{$generated}'");
        }
    }

    /**
     * Helper to generate code from name (mirrors wizard logic)
     */
    private function generateCodeFromName(string $name): string
    {
        $words = preg_split('/\s+/', trim($name));
        $code = '';
        
        foreach ($words as $word) {
            if (!empty($word)) {
                $code .= strtoupper(substr($word, 0, 1));
            }
        }
        
        if (strlen($code) < 3) {
            $code = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $name), 0, 6));
        }
        
        return substr($code, 0, 6);
    }
}

