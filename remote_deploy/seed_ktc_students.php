<?php

// Try different bootstrap paths
$bootstrapPaths = [
    __DIR__ . '/../api/bootstrap/app.php',
    __DIR__ . '/bootstrap/app.php',
    '/var/www/html/bootstrap/app.php',
];

$bootstrapped = false;
foreach ($bootstrapPaths as $path) {
    if (file_exists($path)) {
        require_once $path;
        $bootstrapped = true;
        break;
    }
}

if (!$bootstrapped) {
    // Fallback: Use Laravel artisan
    echo "⚠️  Bootstrap file not found. Please run: php artisan db:seed --class=KtcStudentsSeeder\n";
    exit(1);
}

use App\Models\Tenant;
use App\Models\Campus;
use App\Models\Hostel;
use App\Models\User;
use App\Models\Student;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

echo "🌱 Seeding KTC Students\n";
echo "======================\n\n";

// Find KTC tenant
$tenant = Tenant::where('code', 'KTC')->first();

if (!$tenant) {
    echo "❌ KTC tenant not found. Please create it first.\n";
    exit(1);
}

echo "✅ Found tenant: {$tenant->name} ({$tenant->code})\n\n";

// Set tenant context
tenancy()->initialize($tenant);

// Get or create campus
$campus = Campus::first();
if (!$campus) {
    echo "❌ No campus found for KTC. Please create a campus first.\n";
    exit(1);
}

echo "✅ Using campus: {$campus->name}\n";

// Get hostels
$hostels = Hostel::where('campus_id', $campus->id)->get();
if ($hostels->isEmpty()) {
    echo "❌ No hostels found. Please create hostels first.\n";
    exit(1);
}

echo "✅ Found {$hostels->count()} hostel(s)\n\n";

// Student data
$studentsData = [
    ['name' => 'Rajesh Kumar', 'phone' => '+919876543210', 'roll_no' => 'KTC2024001', 'program' => 'B.Tech', 'branch' => 'Computer Science', 'year' => 1],
    ['name' => 'Priya Sharma', 'phone' => '+919876543211', 'roll_no' => 'KTC2024002', 'program' => 'B.Tech', 'branch' => 'Electronics', 'year' => 1],
    ['name' => 'Amit Patel', 'phone' => '+919876543212', 'roll_no' => 'KTC2024003', 'program' => 'B.Tech', 'branch' => 'Mechanical', 'year' => 2],
    ['name' => 'Sneha Reddy', 'phone' => '+919876543213', 'roll_no' => 'KTC2024004', 'program' => 'B.Tech', 'branch' => 'Civil', 'year' => 2],
    ['name' => 'Vikram Singh', 'phone' => '+919876543214', 'roll_no' => 'KTC2024005', 'program' => 'B.Tech', 'branch' => 'Computer Science', 'year' => 3],
    ['name' => 'Anjali Mehta', 'phone' => '+919876543215', 'roll_no' => 'KTC2024006', 'program' => 'B.Tech', 'branch' => 'Electronics', 'year' => 3],
    ['name' => 'Rahul Verma', 'phone' => '+919876543216', 'roll_no' => 'KTC2024007', 'program' => 'B.Tech', 'branch' => 'Mechanical', 'year' => 4],
    ['name' => 'Kavya Nair', 'phone' => '+919876543217', 'roll_no' => 'KTC2024008', 'program' => 'B.Tech', 'branch' => 'Computer Science', 'year' => 4],
    ['name' => 'Arjun Desai', 'phone' => '+919876543218', 'roll_no' => 'KTC2024009', 'program' => 'B.Tech', 'branch' => 'Electronics', 'year' => 1],
    ['name' => 'Divya Joshi', 'phone' => '+919876543219', 'roll_no' => 'KTC2024010', 'program' => 'B.Tech', 'branch' => 'Civil', 'year' => 2],
];

$created = 0;
$skipped = 0;

foreach ($studentsData as $index => $data) {
    // Get a hostel (round-robin)
    $hostel = $hostels[$index % $hostels->count()];
    
    // Check if user already exists
    $existingUser = User::on('pgsql')->where('phone', $data['phone'])->first();
    
    if ($existingUser) {
        echo "⏭️  Skipping {$data['name']} - user already exists\n";
        $skipped++;
        continue;
    }
    
    // Create user in central database
    $user = User::on('pgsql')->create([
        'tenant_id' => $tenant->id,
        'name' => $data['name'],
        'phone' => $data['phone'],
        'email' => strtolower(str_replace(' ', '.', $data['name'])) . '@ktc.edu',
        'password' => Hash::make('Student@123'),
        'kind' => 'student',
        'status' => 'Active',
    ]);
    
    // Generate student UID and map_student_id
    $year = now()->format('Y');
    $studentUid = 'KTC-' . $year . '-' . str_pad((string)($index + 1), 4, '0', STR_PAD_LEFT);
    $mapStudentId = 'MAP-' . $studentUid;
    
    // Create student record in tenant database
    $student = Student::create([
        'user_id' => $user->id,
        'hostel_id' => $hostel->id,
        'student_uid' => $studentUid,
        'map_student_id' => $mapStudentId,
        'roll_no' => $data['roll_no'],
        'enrollment_no' => 'EN' . $data['roll_no'],
        'program' => $data['program'],
        'branch' => $data['branch'],
        'year_of_study' => $data['year'],
        'admission_year' => 2024,
        'guardian' => [
            'name' => 'Guardian of ' . $data['name'],
            'phone' => '+919' . rand(100000000, 999999999),
        ],
    ]);
    
    echo "✅ Created: {$data['name']} ({$data['phone']}) - {$data['roll_no']} - {$hostel->name}\n";
    $created++;
}

echo "\n";
echo "📊 Summary:\n";
echo "   Created: {$created} students\n";
echo "   Skipped: {$skipped} students\n";
echo "\n";
echo "🔑 Default Password: Student@123\n";
echo "📱 Students can login with their phone numbers\n";
echo "\n✅ Seeding complete!\n";
