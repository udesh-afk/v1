<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Find KTC tenant
$tenant = \App\Models\Tenant::where('code', 'KTC')->first();

if (!$tenant) {
    echo "KTC tenant not found\n";
    exit(1);
}

// Initialize tenancy
tenancy()->initialize($tenant);

// Find College Management users
$users = \App\Models\User::whereHas('roles', function($q) {
    $q->where('name', 'College Management');
})->get(['id', 'name', 'phone', 'email', 'status']);

echo "College Management Users for KTC:\n";
echo str_repeat("=", 60) . "\n";

if ($users->isEmpty()) {
    echo "No College Management users found.\n";
    echo "\nTo create one, you can:\n";
    echo "1. Use phone: +919900000004 (demo user)\n";
    echo "2. Or create a new user via onboarding wizard\n";
} else {
    foreach ($users as $user) {
        echo "Name: {$user->name}\n";
        echo "Phone: {$user->phone}\n";
        echo "Email: " . ($user->email ?? 'N/A') . "\n";
        echo "Status: {$user->status}\n";
        echo str_repeat("-", 60) . "\n";
    }
}

echo "\nLogin Instructions:\n";
echo "1. Go to: https://ktc.doceframework.com/college-mgmt/login\n";
echo "2. Enter phone number (with +91 country code)\n";
echo "3. Click 'Send OTP'\n";
echo "4. Enter OTP: 123456 (development mode)\n";
echo "\n";

tenancy()->end();
