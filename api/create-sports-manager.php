<?php

/**
 * Quick script to create Sports Manager user
 * Run: php create-sports-manager.php
 */

require __DIR__ . '/vendor/autoload.php';

$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

// Try to find a tenant (prefer STXAV, then any tenant)
$tenant = Tenant::where('code', 'STXAV')->first() 
    ?? Tenant::where('code', 'MAP-ROOT')->first()
    ?? Tenant::first();

if (!$tenant) {
    echo "❌ No tenant found. Please create a tenant first.\n";
    exit(1);
}

echo "📋 Using tenant: {$tenant->code} ({$tenant->name})\n";

// Initialize tenant context if using multi-tenancy
if (method_exists($app, 'make') && class_exists('Stancl\Tenancy\Tenancy')) {
    try {
        tenancy()->initialize($tenant);
    } catch (\Exception $e) {
        // If tenancy not available, continue without it
    }
}

// Create Sports Manager user
$phone = '+919900000011'; // Standard demo phone for Sports Manager
$user = User::updateOrCreate(
    ['phone' => $phone],
    [
        'tenant_id' => $tenant->id,
        'name' => 'Sports Manager Demo',
        'email' => null,
        'kind' => 'SportsManager',
        'password' => Hash::make('demo123'), // For web if needed
    ]
);

// Assign role
if (!$user->hasRole('Sports Manager')) {
    $user->assignRole('Sports Manager');
    echo "✅ Assigned 'Sports Manager' role to user\n";
} else {
    echo "✅ User already has 'Sports Manager' role\n";
}

echo "\n";
echo "✅ Sports Manager user created/updated!\n";
echo "\n";
echo "📱 Login Credentials:\n";
echo "   Phone: {$phone}\n";
echo "   OTP: 123456 (development mode)\n";
echo "\n";





