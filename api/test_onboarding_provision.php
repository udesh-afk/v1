<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Services\Onboarding\OnboardingWizardService;
use App\Models\OnboardingWizard;
use App\Models\Tenant;

echo "🚀 Testing Onboarding Wizard - LIVE TEST\n";
echo str_repeat("=", 60) . "\n\n";

$service = new OnboardingWizardService();

// Generate unique names for this test run
$timestamp = time();
$uniqueSuffix = substr(md5($timestamp), 0, 6);

// Simulate the exact payload structure that Filament sends
$wizardData = [
    'wizard' => [  // This is how Filament wraps the data
        'tenant' => [
            'name' => "Test College JNU {$uniqueSuffix}",
            'subdomain' => "test-jnu-{$uniqueSuffix}",  // THE NEW FIELD!
            'rector_name' => 'Dr. Rajesh Kumar',
            'rector_phone' => '9876543210',
            'logo' => null,
        ],
        'campus' => [
            'name' => 'Main Campus',
        ],
        'hostel' => [
            'name' => 'Boys Hostel A',
            'gender_mode' => 'Male',
            'location' => 'North Block',
            'address' => [
                'street' => '123 University Road',
                'city' => 'Delhi',
                'state' => 'Delhi',
                'pincode' => '110001',
            ],
        ],
        'hostel_config' => [
            'floors' => [
                [
                    'number' => 1,
                    'rooms' => 5,
                    'room_type' => 'Double',
                ],
                [
                    'number' => 2,
                    'rooms' => 3,
                    'room_type' => 'Single',
                ],
            ],
            'amenities' => ['wifi', 'gym'],
            'modules' => ['attendance_module', 'gate_module'],
        ],
    ],
];

echo "Step 1: Creating wizard with payload (simulating form save)...\n";
$wizard = OnboardingWizard::create([
    'payload' => $wizardData,
    'status' => 'draft',
]);
echo "✓ Wizard created with ID: {$wizard->id}\n";
echo "✓ Payload structure: " . (isset($wizardData['wizard']) ? "Wrapped (Filament format)" : "Direct") . "\n\n";

echo "Step 2: Checking if subdomain is in payload...\n";
$payloadCheck = $wizard->payload['wizard']['tenant']['subdomain'] ?? 'NOT FOUND';
echo "✓ Subdomain in payload: {$payloadCheck}\n\n";

echo "Step 3: PROVISIONING (simulating 'Launch' button click)...\n";
echo "This will:\n";
echo "  - Create tenant\n";
echo "  - Create subdomain/domain\n";
echo "  - Create campus and hostel\n";
echo "  - Create rooms\n";
echo "  - Create default staff\n\n";

try {
    $provisionedWizard = $service->provision($wizard);
    
    echo "✅ PROVISIONING SUCCESSFUL!\n\n";
    echo str_repeat("=", 60) . "\n";
    echo "RESULTS:\n";
    echo str_repeat("=", 60) . "\n\n";
    
    echo "Wizard Status: " . $provisionedWizard->status . "\n";
    echo "Completed At: " . $provisionedWizard->completed_at . "\n";
    echo "Tenant ID: " . $provisionedWizard->tenant_id . "\n\n";
    
    // Check tenant
    $tenant = Tenant::with('domains')->find($provisionedWizard->tenant_id);
    
    if ($tenant) {
        echo "📋 TENANT DETAILS:\n";
        echo "  Name: {$tenant->name}\n";
        echo "  Code: {$tenant->code}\n";
        echo "  Status: " . ($tenant->status->value ?? $tenant->status) . "\n\n";
        
        echo "🌐 DOMAIN/SUBDOMAIN:\n";
        if ($tenant->domains->count() > 0) {
            foreach ($tenant->domains as $domain) {
                echo "  ✓ {$domain->domain}\n";
            }
        } else {
            echo "  ❌ NO DOMAINS CREATED!\n";
        }
        echo "\n";
        
        // Check summary
        $summary = $provisionedWizard->summary;
        echo "📊 SUMMARY:\n";
        echo "  Campus: {$summary['campus']['name']} (Code: {$summary['campus']['code']})\n";
        echo "  Hostel: {$summary['hostel']['name']} (Code: {$summary['hostel']['code']})\n";
        echo "  Rooms Created: {$summary['rooms_created']}\n";
        echo "  Amenities: {$summary['amenities_count']}\n";
        echo "  Modules: {$summary['modules_count']}\n";
        echo "  Staff: {$summary['staff_provisioned']}\n\n";
        
        // Check ready checks
        echo "✅ READY CHECKS:\n";
        foreach ($provisionedWizard->ready_checks as $check => $status) {
            $icon = $status ? '✓' : '✗';
            echo "  {$icon} {$check}\n";
        }
        
        echo "\n" . str_repeat("=", 60) . "\n";
        echo "🎉 SUCCESS! Onboarding wizard works correctly!\n";
        echo str_repeat("=", 60) . "\n\n";
        
        echo "You can now access this tenant at: http://{$tenant->domains->first()->domain}:8000\n";
        
    } else {
        echo "❌ ERROR: Tenant not found!\n";
    }
    
} catch (\Exception $e) {
    echo "❌ PROVISIONING FAILED!\n";
    echo "Error: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . ":" . $e->getLine() . "\n\n";
    echo "Stack trace:\n";
    echo $e->getTraceAsString() . "\n";
}

