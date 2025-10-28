<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\Hostel;
use App\Models\Room;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoStudentsSeeder extends Seeder
{
    /**
     * Seed demo students for each tenant.
     * Creates 50 students per tenant with profiles, hostel/room assignments.
     */
    public function run(): void
    {
        $tenants = Tenant::whereIn('code', ['STXAV', 'NITKT', 'CHRUN', 'ANUN', 'DLART'])->get();
        $totalCreated = 0;

        foreach ($tenants as $tenant) {
            $this->command->info("\n👨‍🎓 Creating students for {$tenant->name}...");
            
            // Get available hostels and rooms for this tenant
            $tenant->run(function () use ($tenant, &$totalCreated) {
                $hostels = Hostel::with('rooms')->get();
                
                if ($hostels->isEmpty()) {
                    $this->command->warn("  ⚠️  No hostels found for {$tenant->name}, skipping students...");
                    return;
                }

                // Create 50 students
                for ($i = 1; $i <= 50; $i++) {
                    $regNumber = strtoupper($tenant->code) . '2024' . str_pad($i, 3, '0', STR_PAD_LEFT);
                    
                    // Check if student already exists
                    $existingUser = User::where('tenant_id', $tenant->id)
                        ->where('kind', 'student')
                        ->where('email', "student{$i}@{$tenant->subdomain}.edu")
                        ->first();
                    
                    if ($existingUser) {
                        continue;
                    }

                    // Determine gender based on number (30 male, 20 female for realistic distribution)
                    $isMale = $i <= 30;
                    $gender = $isMale ? 'male' : 'female';
                    
                    // Pick appropriate hostel
                    $hostel = $hostels->first(function($h) use ($gender) {
                        return $h->gender_mode === $gender || $h->gender_mode === 'coed';
                    });
                    
                    if (!$hostel) {
                        $hostel = $hostels->first(); // Fallback to any hostel
                    }

                    // Assign room (rooms might not exist, so handle gracefully)
                    $room = $hostel->rooms()->where('status', 'available')->first();
                    $roomNumber = $room ? $room->room_number : (100 + $i); // Generate if no rooms

                    // Generate realistic Indian name
                    $name = $this->generateStudentName($gender, $i);
                    
                    // Create user in CENTRAL database
                    $user = User::create([
                        'tenant_id' => $tenant->id,
                        'name' => $name,
                        'email' => "student{$i}@{$tenant->subdomain}.edu",
                        'phone' => '+919' . rand(100000000, 999999999),
                        'kind' => 'student',
                        'password' => Hash::make('Student@123'), // Demo password
                    ]);

                    // Create student record in TENANT database
                    Student::create([
                        'user_id' => $user->id,
                        'registration_number' => $regNumber,
                        'hostel_id' => $hostel->id,
                        'room_number' => (string)$roomNumber,
                        'profile' => [
                            'father_name' => $this->generateFatherName(),
                            'mother_name' => $this->generateMotherName(),
                            'blood_group' => $this->getRandomBloodGroup(),
                            'emergency_contact' => '+919' . rand(100000000, 999999999),
                            'address' => [
                                'city' => $this->getRandomCity(),
                                'state' => $this->getRandomState(),
                                'pincode' => rand(100000, 999999),
                            ],
                            'date_of_birth' => now()->subYears(rand(18, 22))->format('Y-m-d'),
                            'gender' => $gender,
                        ],
                    ]);

                    $totalCreated++;
                    
                    if ($i % 10 == 0) {
                        $this->command->info("  ✅ Created {$i} students...");
                    }
                }
                
                $this->command->info("  ✅ Completed: 50 students for {$tenant->name}");
            });
        }

        $this->command->info("\n✅ Demo students seeding complete!");
        $this->command->info("Total students created: {$totalCreated}");
        $this->command->info("Demo password for all students: Student@123");
    }

    /**
     * Generate realistic Indian student names
     */
    private function generateStudentName(string $gender, int $index): string
    {
        $maleFirstNames = ['Aarav', 'Arjun', 'Rohan', 'Karthik', 'Aditya', 'Rahul', 'Vikram', 'Siddharth', 'Akash', 'Nikhil', 'Pranav', 'Varun', 'Vivek', 'Ankit', 'Raj'];
        $femaleFirstNames = ['Ananya', 'Priya', 'Sneha', 'Divya', 'Kavya', 'Pooja', 'Riya', 'Shruti', 'Anjali', 'Neha', 'Simran', 'Tanvi', 'Meera', 'Ishita', 'Aadhya'];
        $lastNames = ['Sharma', 'Patel', 'Kumar', 'Singh', 'Reddy', 'Gupta', 'Nair', 'Iyer', 'Desai', 'Mehta', 'Chatterjee', 'Kulkarni', 'Agarwal', 'Joshi', 'Rao'];

        $firstName = $gender === 'male' 
            ? $maleFirstNames[$index % count($maleFirstNames)]
            : $femaleFirstNames[$index % count($femaleFirstNames)];
        
        $lastName = $lastNames[$index % count($lastNames)];
        
        return "{$firstName} {$lastName}";
    }

    private function generateFatherName(): string
    {
        $names = ['Rajesh', 'Suresh', 'Ramesh', 'Mahesh', 'Dinesh', 'Ganesh', 'Naresh', 'Mukesh'];
        $lastNames = ['Kumar', 'Singh', 'Sharma', 'Patel', 'Reddy', 'Gupta'];
        return $names[array_rand($names)] . ' ' . $lastNames[array_rand($lastNames)];
    }

    private function generateMotherName(): string
    {
        $names = ['Sunita', 'Kavita', 'Anita', 'Geeta', 'Mamta', 'Rekha', 'Usha', 'Radha'];
        $lastNames = ['Devi', 'Kumari', 'Sharma', 'Patel', 'Reddy', 'Gupta'];
        return $names[array_rand($names)] . ' ' . $lastNames[array_rand($lastNames)];
    }

    private function getRandomBloodGroup(): string
    {
        $groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
        return $groups[array_rand($groups)];
    }

    private function getRandomCity(): string
    {
        $cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow'];
        return $cities[array_rand($cities)];
    }

    private function getRandomState(): string
    {
        $states = ['Maharashtra', 'Delhi', 'Karnataka', 'Telangana', 'Tamil Nadu', 'West Bengal', 'Gujarat', 'Rajasthan', 'Uttar Pradesh'];
        return $states[array_rand($states)];
    }
}

