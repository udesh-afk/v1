<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Find KTC tenant
$tenant = \App\Models\Tenant::where('code', 'KTC')->first();
tenancy()->initialize($tenant);

// Simulate Filament table query
$query = \App\Models\Student::query()->with(['hostel']);

// Test pagination
$paginated = $query->paginate(10);

echo "Testing Filament Table Query\n";
echo str_repeat("=", 80) . "\n\n";

echo "Total Students: " . $paginated->total() . "\n";
echo "Per Page: " . $paginated->perPage() . "\n";
echo "Current Page: " . $paginated->currentPage() . "\n";
echo "Items on this page: " . $paginated->count() . "\n\n";

if ($paginated->count() > 0) {
    echo "First student:\n";
    $first = $paginated->first();
    echo "  ID: {$first->id}\n";
    echo "  Student UID: {$first->student_uid}\n";
    echo "  User ID: {$first->user_id}\n";
    echo "  Hostel ID: {$first->hostel_id}\n";
    
    // Test user lookup
    try {
        $user = \App\Models\User::on('pgsql')->find($first->user_id);
        echo "  User Name: " . ($user ? $user->name : 'NOT FOUND') . "\n";
    } catch (\Exception $e) {
        echo "  User Lookup Error: " . $e->getMessage() . "\n";
    }
} else {
    echo "⚠️  No students in paginated result!\n";
}

tenancy()->end();
