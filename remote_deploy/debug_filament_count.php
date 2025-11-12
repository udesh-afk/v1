<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Find KTC tenant
$tenant = \App\Models\Tenant::where('code', 'KTC')->first();
tenancy()->initialize($tenant);

// Simulate what Filament does - get the query and count
$query = \App\Filament\CampusManager\Resources\StudentResource::getEloquentQuery();

echo "Testing Filament StudentResource Query and Count\n";
echo str_repeat("=", 80) . "\n\n";

// Test 1: Get SQL
echo "1. Query SQL:\n";
echo $query->toSql() . "\n";
echo "Bindings: " . json_encode($query->getBindings()) . "\n\n";

// Test 2: Count
echo "2. Count Result:\n";
try {
    $count = $query->count();
    echo "Count: {$count}\n\n";
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n\n";
}

// Test 3: Get records
echo "3. Get Records:\n";
try {
    $records = $query->limit(5)->get();
    echo "Records found: " . $records->count() . "\n";
    if ($records->count() > 0) {
        foreach ($records as $record) {
            echo "  - ID: {$record->id}, UID: {$record->student_uid}\n";
        }
    }
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}

// Test 4: Check if TenantScope is applied
echo "\n4. TenantScope Check:\n";
$student = new \App\Models\Student();
$scopes = $student->getGlobalScopes();
echo "Global Scopes: " . (count($scopes) > 0 ? implode(', ', array_keys($scopes)) : 'None') . "\n";

// Test 5: Query without scopes
echo "\n5. Query without global scopes:\n";
$queryWithoutScopes = \App\Models\Student::withoutGlobalScopes()->with(['hostel']);
$countWithoutScopes = $queryWithoutScopes->count();
echo "Count without scopes: {$countWithoutScopes}\n";

tenancy()->end();
