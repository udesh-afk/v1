<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Find KTC tenant
$tenant = \App\Models\Tenant::where('code', 'KTC')->first();
tenancy()->initialize($tenant);

// Simulate Filament StudentResource query
$user = \App\Models\User::on('pgsql')->where('phone', '+919900000201')->first();

echo "Testing Filament StudentResource Query\n";
echo str_repeat("=", 80) . "\n\n";

echo "Campus Manager: {$user->name}\n";
echo "Campus ID: " . ($user->campus_id ?? 'NULL') . "\n\n";

// Simulate the exact query from StudentResource::getEloquentQuery()
$query = \App\Models\Student::query()->with(['hostel']);

// Filter by campus if Campus Manager has a campus_id assigned
if ($user && $user->campus_id) {
    $hostelIds = \App\Models\Hostel::where('campus_id', $user->campus_id)->pluck('id');
    
    if ($hostelIds->isNotEmpty()) {
        $query->whereIn('hostel_id', $hostelIds);
        echo "Filtering by campus_id: {$user->campus_id}\n";
        echo "Hostels in campus: " . $hostelIds->count() . "\n";
    } else {
        $query->whereRaw('1 = 0');
        echo "No hostels in campus - query will return empty\n";
    }
} else {
    echo "No campus_id - showing all students\n";
}

// Test the query
try {
    $students = $query->get();
    echo "\nStudents found: " . $students->count() . "\n\n";
    
    if ($students->count() > 0) {
        echo "First 3 students:\n";
        foreach ($students->take(3) as $student) {
            $user = \App\Models\User::on('pgsql')->find($student->user_id);
            echo "  - {$user->name} (UID: {$student->student_uid}, Hostel ID: {$student->hostel_id})\n";
        }
    } else {
        echo "⚠️  No students found!\n\n";
        echo "Let's check if students exist at all:\n";
        $allStudents = \App\Models\Student::all();
        echo "Total students in database: " . $allStudents->count() . "\n";
    }
} catch (\Exception $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString() . "\n";
}

tenancy()->end();
