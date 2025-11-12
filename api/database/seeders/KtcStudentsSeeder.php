<?php

namespace Database\Seeders;

use App\Models\Tenant;
use App\Models\Campus;
use App\Models\Hostel;
use App\Models\User;
use App\Models\Student;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class KtcStudentsSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('🌱 Seeding KTC Students');
        $this->command->info('======================');
        $this->command->newLine();

        // Find KTC tenant
        $tenant = Tenant::where('code', 'KTC')->first();

        if (!$tenant) {
            $this->command->error('❌ KTC tenant not found. Please create it first.');
            return;
        }

        $this->command->info("✅ Found tenant: {$tenant->name} ({$tenant->code})");
        $this->command->newLine();

        // Set tenant context
        tenancy()->initialize($tenant);

        // Get or create campus
        $campus = Campus::first();
        if (!$campus) {
            $this->command->error('❌ No campus found for KTC. Please create a campus first.');
            return;
        }

        $this->command->info("✅ Using campus: {$campus->name}");

        // Get hostels
        $hostels = Hostel::where('campus_id', $campus->id)->get();
        if ($hostels->isEmpty()) {
            $this->command->error('❌ No hostels found. Please create hostels first.');
            return;
        }

        $this->command->info("✅ Found {$hostels->count()} hostel(s)");
        $this->command->newLine();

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
                $this->command->warn("⏭️  Skipping {$data['name']} - user already exists");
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
                'program' => $data['program'],
                'year_of_study' => $data['year'],
                'admission_year' => 2024,
                'guardian' => [
                    'name' => 'Guardian of ' . $data['name'],
                    'phone' => '+919' . rand(100000000, 999999999),
                ],
            ]);
            
            $this->command->info("✅ Created: {$data['name']} ({$data['phone']}) - {$data['roll_no']} - {$hostel->name}");
            $created++;
        }

        $this->command->newLine();
        $this->command->info('📊 Summary:');
        $this->command->info("   Created: {$created} students");
        $this->command->info("   Skipped: {$skipped} students");
        $this->command->newLine();
        $this->command->info('🔑 Default Password: Student@123');
        $this->command->info('📱 Students can login with their phone numbers');
        $this->command->newLine();
        $this->command->info('✅ Seeding complete!');
    }
}
