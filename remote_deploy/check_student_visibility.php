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

// Get Campus Manager user
$campusManager = \App\Models\User::on('pgsql')->where('phone', '+919900000201')->first();

if (!$campusManager) {
    echo "Campus Manager not found\n";
    exit(1);
}

echo "Campus Manager: {$campusManager->name}\n";
echo "Campus ID: " . ($campusManager->campus_id ?? 'NULL') . "\n";
echo str_repeat("=", 80) . "\n\n";

// Get all students
$allStudents = \App\Models\Student::with('hostel')->get();

echo "Total Students in Database: " . $allStudents->count() . "\n\n";

// Check students with/without hostels
$studentsWithHostel = $allStudents->filter(fn($s) => $s->hostel_id);
$studentsWithoutHostel = $allStudents->filter(fn($s) => !$s->hostel_id);

echo "Students WITH hostel_id: " . $studentsWithHostel->count() . "\n";
echo "Students WITHOUT hostel_id: " . $studentsWithoutHostel->count() . "\n\n";

// If campus manager has campus_id, check students in that campus
if ($campusManager->campus_id) {
    $campusHostels = \App\Models\Hostel::where('campus_id', $campusManager->campus_id)->pluck('id');
    echo "Hostels in Campus Manager's Campus: " . $campusHostels->count() . "\n";
    
    if ($campusHostels->count() > 0) {
        $studentsInCampus = $allStudents->whereIn('hostel_id', $campusHostels);
        echo "Students in Campus Hostels: " . $studentsInCampus->count() . "\n\n";
        
        if ($studentsInCampus->count() === 0) {
            echo "⚠️  ISSUE: Students exist but none are assigned to hostels in the Campus Manager's campus!\n\n";
            echo "Students without hostel assignment:\n";
            foreach ($studentsWithoutHostel->take(5) as $student) {
                $user = $student->user;
                echo "  - {$user->name} (Phone: {$user->phone}, Student UID: {$student->student_uid})\n";
            }
        }
    } else {
        echo "⚠️  ISSUE: No hostels found in Campus Manager's campus!\n";
    }
} else {
    echo "⚠️  ISSUE: Campus Manager doesn't have a campus_id assigned!\n";
    echo "This means the StudentResource query won't filter by campus.\n\n";
    echo "Students should still be visible if there's no campus filtering.\n";
    echo "Let's check if there's a scope on Student model...\n";
}

// Check if Student model has any global scopes
$studentModel = new \App\Models\Student();
$scopes = $studentModel->getGlobalScopes();
echo "\nStudent Model Global Scopes: " . (count($scopes) > 0 ? implode(', ', array_keys($scopes)) : 'None') . "\n";

tenancy()->end();
