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

// Simulate the StudentResource query
$user = \App\Models\User::on('pgsql')->where('phone', '+919900000201')->first();

echo "Testing StudentResource Query\n";
echo str_repeat("=", 80) . "\n\n";

echo "Campus Manager: {$user->name}\n";
echo "Campus ID: " . ($user->campus_id ?? 'NULL') . "\n\n";

// Test the exact query from StudentResource
$query = \App\Models\Student::query()->with(['hostel']);

if ($user && $user->campus_id) {
    $hostelIds = \App\Models\Hostel::where('campus_id', $user->campus_id)->pluck('id');
    $query->whereIn('hostel_id', $hostelIds);
    echo "Filtering by campus_id: {$user->campus_id}\n";
    echo "Hostels in campus: " . $hostelIds->count() . "\n";
} else {
    echo "No campus_id - showing all students\n";
}

$students = $query->get();

echo "\nStudents found by query: " . $students->count() . "\n\n";

if ($students->count() > 0) {
    echo "First 5 students:\n";
    foreach ($students->take(5) as $student) {
        $user = $student->user;
        echo "  - {$user->name} (UID: {$student->student_uid}, Hostel ID: {$student->hostel_id})\n";
    }
} else {
    echo "⚠️  No students found!\n\n";
    echo "Let's check if students exist at all:\n";
    $allStudents = \App\Models\Student::all();
    echo "Total students in database: " . $allStudents->count() . "\n";
    
    if ($allStudents->count() > 0) {
        echo "\nSample student:\n";
        $sample = $allStudents->first();
        $sampleUser = $sample->user;
        echo "  Name: {$sampleUser->name}\n";
        echo "  Student UID: {$sample->student_uid}\n";
        echo "  Hostel ID: {$sample->hostel_id}\n";
        echo "  Hostel exists: " . ($sample->hostel ? 'Yes' : 'No') . "\n";
    }
}

tenancy()->end();
