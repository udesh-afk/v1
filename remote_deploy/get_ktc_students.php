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

// Find students
$students = \App\Models\Student::with(['user'])
    ->limit(20)
    ->get();

echo "KTC Student Credentials for Mobile App\n";
echo str_repeat("=", 80) . "\n\n";

if ($students->isEmpty()) {
    echo "No students found in KTC tenant.\n";
    echo "\nTo create students, run:\n";
    echo "php artisan db:seed --class=Database\\Seeders\\KtcStudentsSeeder\n";
} else {
    echo "Total Students Found: " . $students->count() . "\n\n";
    
    foreach ($students as $student) {
        $user = $student->user;
        echo "Name: " . ($user->name ?? 'N/A') . "\n";
        echo "Phone: " . ($user->phone ?? 'N/A') . "\n";
        echo "Student UID: " . ($student->student_uid ?? 'N/A') . "\n";
        echo "Roll No: " . ($student->roll_no ?? 'N/A') . "\n";
        echo "Program: " . ($student->program ?? 'N/A') . "\n";
        echo "Year: " . ($student->year_of_study ?? 'N/A') . "\n";
        echo "Status: " . ($user->status ?? 'N/A') . "\n";
        echo str_repeat("-", 80) . "\n";
    }
    
    echo "\n";
    echo "Mobile App Login Instructions:\n";
    echo "1. Open the student mobile app\n";
    echo "2. Select tenant: KTC (Kaveri Tech College)\n";
    echo "3. Enter phone number (with +91 country code)\n";
    echo "4. Click 'Send OTP'\n";
    echo "5. Enter OTP: 123456 (development mode)\n";
    echo "\n";
    echo "Sample Credentials (First 5 students):\n";
    echo str_repeat("=", 80) . "\n";
    
    foreach ($students->take(5) as $index => $student) {
        $user = $student->user;
        echo ($index + 1) . ". " . ($user->name ?? 'N/A') . "\n";
        echo "   Phone: " . ($user->phone ?? 'N/A') . "\n";
        echo "   Student UID: " . ($student->student_uid ?? 'N/A') . "\n";
        echo "   Roll No: " . ($student->roll_no ?? 'N/A') . "\n";
        echo "\n";
    }
}

tenancy()->end();
