<?php

/**
 * Create demo users for all staff roles
 * Run: php artisan tinker < create-demo-staff-users.php
 */

$tenant = \App\Models\Tenant::where('code', 'STXAV')->first();
if (!$tenant) {
    echo "Tenant STXAV not found\n";
    exit(1);
}

tenancy()->initialize($tenant);

$rolesToCreate = [
    'Guard' => [
        'name' => 'Rajesh Guard',
        'email' => 'guard1@stxaviers.edu',
        'phone' => '+919876543690',
    ],
    'HK Supervisor' => [
        'name' => 'Lakshmi HK',
        'email' => 'hk1@stxaviers.edu',
        'phone' => '+919876543691',
    ],
    'RM Supervisor' => [
        'name' => 'Krishna RM',
        'email' => 'rm1@stxaviers.edu',
        'phone' => '+919876543692',
    ],
    'Laundry Manager' => [
        'name' => 'Sunita Laundry',
        'email' => 'laundry1@stxaviers.edu',
        'phone' => '+919876543693',
    ],
    'Sports Manager' => [
        'name' => 'Vikram Sports',
        'email' => 'sports1@stxaviers.edu',
        'phone' => '+919876543694',
    ],
];

foreach ($rolesToCreate as $roleName => $userData) {
    // Check if user already exists
    $existingUser = \App\Models\User::where('email', $userData['email'])
        ->where('tenant_id', $tenant->id)
        ->first();
    
    if ($existingUser) {
        // Check if user has the correct role
        if ($existingUser->hasRole($roleName)) {
            echo "✓ User {$userData['name']} already exists with role {$roleName}\n";
            continue;
        } else {
            // Assign the role
            $existingUser->assignRole($roleName);
            echo "✓ Assigned role {$roleName} to existing user {$userData['name']}\n";
            continue;
        }
    }
    
    // Create new user
    $user = \App\Models\User::create([
        'name' => $userData['name'],
        'email' => $userData['email'],
        'phone' => $userData['phone'],
        'password' => \Hash::make('password123'),
        'tenant_id' => $tenant->id,
        'is_active' => true,
        'is_map_staff' => true, // All these roles are MAP staff
    ]);
    
    // Assign role
    $user->assignRole($roleName);
    
    echo "✓ Created user {$userData['name']} with role {$roleName} (ID: {$user->id})\n";
}

echo "\n✅ All demo staff users created/updated!\n";

