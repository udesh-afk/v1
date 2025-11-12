<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Simulate Filament request
$user = \App\Models\User::on('pgsql')->where('phone', '+919900000201')->first();
auth()->login($user);

$tenant = \App\Models\Tenant::where('code', 'KTC')->first();
tenancy()->initialize($tenant);

echo "Testing Table Column Access\n";
echo str_repeat("=", 80) . "\n\n";

$students = \App\Models\Student::with(['hostel'])->limit(3)->get();

foreach ($students as $student) {
    echo "Student: {$student->student_uid}\n";
    
    // Test each column that Filament tries to access
    try {
        echo "  student_uid: " . ($student->student_uid ?? 'NULL') . "\n";
    } catch (\Exception $e) {
        echo "  ❌ student_uid ERROR: " . $e->getMessage() . "\n";
    }
    
    try {
        echo "  roll_no: " . ($student->roll_no ?? 'NULL') . "\n";
    } catch (\Exception $e) {
        echo "  ❌ roll_no ERROR: " . $e->getMessage() . "\n";
    }
    
    try {
        echo "  program: " . ($student->program ?? 'NULL') . "\n";
    } catch (\Exception $e) {
        echo "  ❌ program ERROR: " . $e->getMessage() . "\n";
    }
    
    try {
        echo "  year_of_study: " . ($student->year_of_study ?? 'NULL') . "\n";
    } catch (\Exception $e) {
        echo "  ❌ year_of_study ERROR: " . $e->getMessage() . "\n";
    }
    
    try {
        $hostelName = $student->hostel ? $student->hostel->name : 'NULL';
        echo "  hostel.name: {$hostelName}\n";
    } catch (\Exception $e) {
        echo "  ❌ hostel.name ERROR: " . $e->getMessage() . "\n";
    }
    
    try {
        echo "  hostel_fee_paid: " . ($student->hostel_fee_paid ? 'true' : 'false') . "\n";
    } catch (\Exception $e) {
        echo "  ❌ hostel_fee_paid ERROR: " . $e->getMessage() . "\n";
    }
    
    try {
        echo "  created_at: " . ($student->created_at ? $student->created_at->format('d M Y') : 'NULL') . "\n";
    } catch (\Exception $e) {
        echo "  ❌ created_at ERROR: " . $e->getMessage() . "\n";
    }
    
    echo "\n";
}

tenancy()->end();
