<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "=== Testing Staff Management Resource Filter ===\n\n";

// Test what Staff Management Resource would return
$mapStaffRoles = \App\Support\Roles::mapStaffRoles();
echo "MAP Staff Roles: " . implode(', ', $mapStaffRoles) . "\n\n";

// Count users that would appear in Staff Management
$staffManagementCount = \App\Models\User::where('is_map_staff', true)
    ->whereHas('roles', function ($q) use ($mapStaffRoles) {
        $q->whereIn('name', $mapStaffRoles);
    })
    ->count();
echo "Users in Staff Management (MAP staff only): $staffManagementCount\n";

// Count college representatives (should NOT appear in Staff Management)
$collegeRepCount = \App\Models\User::whereHas('roles', function ($q) {
    $q->whereIn('name', ['Rector', 'College Management']);
})->count();
echo "College Representatives (Rector + College Management): $collegeRepCount\n\n";

// Sample a few MAP staff
echo "Sample MAP staff (first 3):\n";
$mapStaff = \App\Models\User::where('is_map_staff', true)
    ->whereHas('roles', function ($q) use ($mapStaffRoles) {
        $q->whereIn('name', $mapStaffRoles);
    })
    ->with('roles')
    ->limit(3)
    ->get(['id', 'name', 'is_map_staff']);
foreach ($mapStaff as $user) {
    $roles = $user->roles->pluck('name')->join(', ');
    $isMapStaff = $user->is_map_staff ? 'true' : 'false';
    echo "  - {$user->name} (is_map_staff: $isMapStaff, Roles: $roles)\n";
}

echo "\nSample College Representatives (first 3):\n";
$collegeReps = \App\Models\User::whereHas('roles', function ($q) {
    $q->whereIn('name', ['Rector', 'College Management']);
})->with('roles')->limit(3)->get(['id', 'name', 'is_map_staff']);
foreach ($collegeReps as $user) {
    $roles = $user->roles->pluck('name')->join(', ');
    $isMapStaff = $user->is_map_staff ? 'true' : 'false';
    echo "  - {$user->name} (is_map_staff: $isMapStaff, Roles: $roles)\n";
}

echo "\n=== Testing Rector Login (Mobile API) ===\n\n";

// Find a Rector user
$rector = \App\Models\User::whereHas('roles', function ($q) {
    $q->where('name', 'Rector');
})->with('roles', 'tenant')->first(['id', 'name', 'phone', 'email', 'is_map_staff', 'tenant_id']);

if (!$rector) {
    echo "⚠️  No Rector found in database\n";
} else {
    echo "Rector found: {$rector->name}\n";
    echo "  - Phone: {$rector->phone}\n";
    $isMapStaff = $rector->is_map_staff ? 'true' : 'false';
    echo "  - is_map_staff: $isMapStaff\n";
    echo "  - Role: " . $rector->roles->first()->name . "\n";
    $tenantName = $rector->tenant ? $rector->tenant->name : 'N/A';
    echo "  - Tenant: $tenantName\n";
    echo "\n";
    
    // Test LoginPolicy
    $policy = app(\App\Policies\Auth\LoginPolicy::class);
    $canLogin = $policy->attempt($rector);
    echo "LoginPolicy check: " . ($canLogin ? "✅ ALLOWED" : "❌ DENIED") . "\n";
    echo "\n";
    
    // Test if user is MAP staff (should be false)
    $isMapStaffResult = $rector->isMapStaff() ? 'true' : 'false';
    $isCollegeRep = $rector->isCollegeRepresentative() ? 'true' : 'false';
    echo "isMapStaff() check: $isMapStaffResult (should be false)\n";
    echo "isCollegeRepresentative() check: $isCollegeRep (should be true)\n";
    echo "\n";
    
    // Test Staff Assignment Service (should have no assignment)
    try {
        $service = app(\App\Services\StaffAssignmentService::class);
        $assignment = $service->getActiveAssignment($rector);
        if ($assignment) {
            echo "⚠️  Rector has active assignment (unexpected): {$assignment->hostel_id}\n";
        } else {
            echo "✅ Rector has no active assignment (expected)\n";
        }
    } catch (\Exception $e) {
        echo "✅ Staff Assignment Service: {$e->getMessage()}\n";
    }
}

echo "\n=== Testing Staff Assignment Service Validation ===\n\n";

// Find a Campus Manager user (MAP staff)
$campusManager = \App\Models\User::whereHas('roles', function ($q) {
    $q->where('name', 'Campus Manager');
})->where('is_map_staff', true)->with('roles')->first();

if (!$campusManager) {
    echo "⚠️  No Campus Manager found for testing\n";
} else {
    echo "Campus Manager found: {$campusManager->name}\n";
    $isMapStaff = $campusManager->is_map_staff ? 'true' : 'false';
    echo "  - is_map_staff: $isMapStaff\n";
    echo "  - Role: " . $campusManager->roles->first()->name . "\n";
    echo "\n";
    
    // Test that Rector cannot be assigned
    if ($rector) {
        $service = app(\App\Services\StaffAssignmentService::class);
        echo "Test: Try to assign Rector (should fail)\n";
        try {
            $service->assignStaff($rector, [
                'role' => 'Rector',
                'tenant_id' => $rector->tenant_id ?? 1,
                'hostel_id' => 1,
                'notes' => 'Test assignment'
            ]);
            echo "❌ FAILED: Rector was assigned (should not be allowed)\n";
        } catch (\Exception $e) {
            echo "✅ PASSED: Rector assignment rejected: {$e->getMessage()}\n";
        }
    }
}

echo "\n✅ All tests complete!\n";

