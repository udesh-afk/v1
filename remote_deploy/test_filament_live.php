<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Simulate Filament request - login as Campus Manager
$user = \App\Models\User::on('pgsql')->where('phone', '+919900000201')->first();
auth()->login($user);

// Find KTC tenant
$tenant = \App\Models\Tenant::where('code', 'KTC')->first();
tenancy()->initialize($tenant);

echo "Testing Filament StudentResource in Live Context\n";
echo str_repeat("=", 80) . "\n\n";

echo "User: {$user->name}\n";
echo "Tenant: {$tenant->name}\n";
echo "Tenant ID: {$tenant->id}\n\n";

// Test the exact query Filament uses
$query = \App\Filament\CampusManager\Resources\StudentResource::getEloquentQuery();

echo "Query SQL:\n";
echo $query->toSql() . "\n";
echo "Bindings: " . json_encode($query->getBindings()) . "\n\n";

// Test count (what Filament does first)
echo "Count Test:\n";
try {
    $count = $query->count();
    echo "✅ Count: {$count}\n\n";
} catch (\Exception $e) {
    echo "❌ Count Error: " . $e->getMessage() . "\n\n";
}

// Test pagination (what Filament does for table)
echo "Pagination Test:\n";
try {
    $paginated = $query->paginate(10);
    echo "✅ Total: {$paginated->total()}\n";
    echo "✅ Per Page: {$paginated->perPage()}\n";
    echo "✅ Current Page: {$paginated->currentPage()}\n";
    echo "✅ Items: {$paginated->count()}\n\n";
    
    if ($paginated->count() > 0) {
        echo "First 3 records:\n";
        foreach ($paginated->take(3) as $record) {
            echo "  - ID: {$record->id}, UID: {$record->student_uid}\n";
        }
    }
} catch (\Exception $e) {
    echo "❌ Pagination Error: " . $e->getMessage() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString() . "\n";
}

tenancy()->end();
