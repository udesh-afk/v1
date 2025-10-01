<?php

namespace Database\Seeders;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Domain\Checklists\Models\ChecklistTemplate;
use App\Domain\Gate\Models\GateDevice;
use App\Domain\Visitors\Models\GuestVisit;
use App\Models\AttendanceLog;
use App\Models\AttendanceSession;
use App\Models\Campus;
use App\Models\GateEntry;
use App\Models\Hostel;
use App\Models\LaundryCycle;
use App\Models\LaundryRequest;
use App\Models\Notice;
use App\Models\Room;
use App\Models\RoomAllocation;
use App\Models\RoomBed;
use App\Models\SportsEnrollment;
use App\Models\SportsEquipmentLoan;
use App\Models\SportsEvent;
use App\Models\Domain\OutPass\OutPass;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoTenantSeeder extends Seeder
{
    protected Tenant $tenant;

    protected Campus $campus;

    protected Hostel $hostelMale;

    protected Hostel $hostelFemale;

    protected array $students = [];

    protected array $staff = [];

    public function run(): void
    {
        $this->command->info('🏗️  Building DEMO-COLLEGE tenant...');

        $this->createTenant();
        $this->createStaff();
        $this->createCampusAndHostels();
        $this->createRoomsAndBeds();
        $this->createStudents();
        $this->allocateStudents();
        $this->createOutPasses();
        $this->createGateEntries();
        $this->createGateDevices();
        $this->createVisitors();
        $this->createAttendance();
        $this->createChecklistTemplates();
        $this->createChecklistInstances();
        $this->createLaundry();
        $this->createSports();
        $this->createNotices();

        $this->command->info('✅ Demo data created successfully!');
        $this->command->info('📧 Login credentials written to docs/demo/DemoCredentials_v1.2.md');
    }

    protected function createTenant(): void
    {
        $this->tenant = Tenant::firstOrCreate([
            'code' => 'DEMO-COLLEGE',
        ], [
            'name' => 'Demo College Hostel',
            'addon_security' => true,
            'addon_sports' => true,
            'addon_laundry' => true,
            'settings' => [
                'payments_s3' => true,
                'sms_events' => ['outpass_approved', 'attendance_missed'],
            ],
        ]);
    }

    protected function createStaff(): void
    {
        $roles = [
            ['name' => 'Super Admin', 'phone' => '+919900000001', 'email' => 'super@demo.map.ac.in', 'kind' => 'SuperAdmin'],
            ['name' => 'Campus Manager Demo', 'phone' => '+919900000002', 'email' => 'campus@demo.map.ac.in', 'kind' => 'CampusManager'],
            ['name' => 'Rector Demo', 'phone' => '+919900000003', 'email' => 'rector@demo.map.ac.in', 'kind' => 'Rector'],
            ['name' => 'Warden H1 Demo', 'phone' => '+919900000004', 'email' => 'warden.h1@demo.map.ac.in', 'kind' => 'Warden'],
            ['name' => 'Warden H2 Demo', 'phone' => '+919900000005', 'email' => 'warden.h2@demo.map.ac.in', 'kind' => 'Warden'],
            ['name' => 'HK Supervisor Demo', 'phone' => '+919900000006', 'email' => 'hk@demo.map.ac.in', 'kind' => 'HKSupervisor'],
            ['name' => 'RM Supervisor Demo', 'phone' => '+919900000007', 'email' => 'rm@demo.map.ac.in', 'kind' => 'RMSupervisor'],
            ['name' => 'Guard Demo', 'phone' => '+919900000008', 'email' => 'guard@demo.map.ac.in', 'kind' => 'Guard'],
            ['name' => 'Laundry Manager Demo', 'phone' => '+919900000009', 'email' => 'laundry@demo.map.ac.in', 'kind' => 'LaundryManager'],
            ['name' => 'Sports Manager Demo', 'phone' => '+919900000010', 'email' => 'sports@demo.map.ac.in', 'kind' => 'SportsManager'],
        ];

        foreach ($roles as $roleData) {
            $user = User::firstOrCreate([
                'phone' => $roleData['phone'],
            ], [
                'tenant_id' => $this->tenant->id,
                'name' => $roleData['name'],
                'email' => $roleData['email'],
                'kind' => $roleData['kind'],
                'password' => Hash::make('demo123'),
            ]);

            $user->assignRole($roleData['kind']);
            $this->staff[$roleData['kind']] = $user;
        }
    }

    protected function createCampusAndHostels(): void
    {
        $this->campus = Campus::firstOrCreate([
            'tenant_id' => $this->tenant->id,
            'code' => 'MAIN',
        ], [
            'name' => 'Main Campus',
            'address' => [
                'line1' => '123 University Road',
                'city' => 'Bangalore',
                'state' => 'Karnataka',
                'pincode' => '560001',
            ],
        ]);

        $this->hostelMale = Hostel::firstOrCreate([
            'campus_id' => $this->campus->id,
            'code' => 'H1',
        ], [
            'name' => 'Hostel 1 (Boys)',
            'gender_mode' => 'Male',
            'curfew_time' => '22:30:00',
            'overnight_enabled' => false,
            'visiting_start' => '16:00:00',
            'visiting_end' => '19:00:00',
            'settings' => [],
        ]);

        $this->hostelFemale = Hostel::firstOrCreate([
            'campus_id' => $this->campus->id,
            'code' => 'H2',
        ], [
            'name' => 'Hostel 2 (Girls)',
            'gender_mode' => 'Female',
            'curfew_time' => '22:30:00',
            'overnight_enabled' => false,
            'visiting_start' => '16:00:00',
            'visiting_end' => '19:00:00',
            'settings' => [],
        ]);
    }

    protected function createRoomsAndBeds(): void
    {
        $hostels = [$this->hostelMale, $this->hostelFemale];
        $blocks = ['A', 'B'];
        $floors = ['1', '2', '3'];
        $roomsPerFloor = 7;
        $bedsPerRoom = 3;

        foreach ($hostels as $hostel) {
            foreach ($blocks as $block) {
                foreach ($floors as $floor) {
                    for ($roomNum = 1; $roomNum <= $roomsPerFloor; $roomNum++) {
                        $room = Room::firstOrCreate([
                            'hostel_id' => $hostel->id,
                            'block_code' => $block,
                            'floor_code' => $floor,
                            'room_no' => str_pad((string) $roomNum, 3, '0', STR_PAD_LEFT),
                        ]);

                        for ($bedNum = 0; $bedNum < $bedsPerRoom; $bedNum++) {
                            RoomBed::firstOrCreate([
                                'room_id' => $room->id,
                                'bed_code' => chr(65 + $bedNum), // A, B, C
                            ], [
                                'state' => 'Available',
                            ]);
                        }
                    }
                }
            }
        }
    }

    protected function createStudents(): void
    {
        $firstNames = ['Arjun', 'Priya', 'Rahul', 'Sneha', 'Karthik', 'Divya', 'Rohan', 'Ananya', 'Vikram', 'Meera'];
        $lastNames = ['Kumar', 'Sharma', 'Patel', 'Reddy', 'Singh', 'Nair', 'Joshi', 'Rao', 'Menon', 'Iyer'];

        $studentCount = 0;
        foreach ([$this->hostelMale, $this->hostelFemale] as $hostel) {
            $gender = $hostel->gender_mode === 'Male' ? 'Male' : 'Female';

            for ($i = 0; $i < 75; $i++) {
                $studentCount++;
                $firstName = $firstNames[array_rand($firstNames)];
                $lastName = $lastNames[array_rand($lastNames)];

                $student = Student::create([
                    'tenant_id' => $this->tenant->id,
                    'map_student_id' => 'STD-DEMO-'.str_pad((string) $studentCount, 4, '0', STR_PAD_LEFT),
                    'student_uid' => 'UID'.str_pad((string) $studentCount, 4, '0', STR_PAD_LEFT),
                    'name' => "{$firstName} {$lastName}",
                    'phone' => '+9199'.str_pad((string) (1000000 + $studentCount), 8, '0', STR_PAD_LEFT),
                    'email' => strtolower("{$firstName}.{$lastName}.{$studentCount}@student.demo.ac.in"),
                    'gender' => $gender,
                    'dob' => now()->subYears(rand(18, 22))->format('Y-m-d'),
                    'roll_no' => 'ROLL'.str_pad((string) $studentCount, 4, '0', STR_PAD_LEFT),
                    'program' => ['B.Tech CSE', 'B.Tech ECE', 'B.Tech ME', 'BBA', 'BCA'][array_rand(['B.Tech CSE', 'B.Tech ECE', 'B.Tech ME', 'BBA', 'BCA'])],
                    'year_of_study' => rand(1, 4),
                    'admission_year' => now()->year - rand(0, 3),
                    'guardian_phone' => '+9199'.str_pad((string) (2000000 + $studentCount), 8, '0', STR_PAD_LEFT),
                    'permanent_address' => json_encode([
                        'line1' => rand(1, 999).' Main Street',
                        'city' => ['Bangalore', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad'][array_rand(['Bangalore', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad'])],
                        'state' => 'Karnataka',
                        'pincode' => '560'.str_pad((string) rand(1, 999), 3, '0', STR_PAD_LEFT),
                    ]),
                    'hostel_id' => $hostel->id,
                ]);

                $this->students["{$hostel->id}"][] = $student;
            }
        }
    }

    protected function allocateStudents(): void
    {
        foreach ([$this->hostelMale, $this->hostelFemale] as $hostel) {
            $beds = RoomBed::whereHas('room', fn ($q) => $q->where('hostel_id', $hostel->id))
                ->where('state', 'Available')
                ->with('room')
                ->get();

            $students = $this->students["{$hostel->id}"] ?? [];

            foreach ($students as $index => $student) {
                if (isset($beds[$index])) {
                    $bed = $beds[$index];
                    RoomAllocation::create([
                        'tenant_id' => $this->tenant->id,
                        'student_id' => $student->id,
                        'room_bed_id' => $bed->id,
                        'effective_from' => now()->subMonths(2),
                        'effective_to' => null,
                    ]);

                    $bed->update(['state' => 'Occupied']);
                }
            }
        }
    }

    protected function createOutPasses(): void
    {
        // Create 40 approved passes for today
        foreach ([$this->hostelMale, $this->hostelFemale] as $hostel) {
            $students = $this->students["{$hostel->id}"] ?? [];
            $selectedStudents = array_slice($students, 0, 20);

            foreach ($selectedStudents as $student) {
                OutPass::create([
                    'tenant_id' => $this->tenant->id,
                    'student_id' => $student->id,
                    'hostel_id' => $hostel->id,
                    'type' => ['Normal', 'Medical', 'Emergency'][array_rand(['Normal', 'Medical', 'Emergency'])],
                    'status' => 'Approved',
                    'reason' => 'Demo reason - '.fake()->sentence(6),
                    'overnight' => false,
                    'requested_at' => now()->subHours(rand(2, 24)),
                    'decided_at' => now()->subHours(rand(1, 12)),
                    'decided_by' => $this->staff['Rector']->id,
                    'valid_until' => now()->addHours(rand(4, 8)),
                ]);
            }
        }

        // Create 15 approved passes for tomorrow
        foreach ([$this->hostelMale, $this->hostelFemale] as $hostel) {
            $students = $this->students["{$hostel->id}"] ?? [];
            $selectedStudents = array_slice($students, 20, 7);

            foreach ($selectedStudents as $student) {
                OutPass::create([
                    'tenant_id' => $this->tenant->id,
                    'student_id' => $student->id,
                    'hostel_id' => $hostel->id,
                    'type' => 'Normal',
                    'status' => 'Approved',
                    'reason' => 'Demo reason - '.fake()->sentence(6),
                    'overnight' => false,
                    'requested_at' => now()->subHours(rand(1, 12)),
                    'decided_at' => now()->subHours(rand(1, 6)),
                    'decided_by' => $this->staff['Rector']->id,
                    'valid_until' => now()->addDay()->addHours(rand(4, 8)),
                ]);
            }
        }
    }

    protected function createGateEntries(): void
    {
        foreach ([$this->hostelMale, $this->hostelFemale] as $hostel) {
            $students = $this->students["{$hostel->id}"] ?? [];
            $selectedStudents = array_slice($students, 0, 15);

            foreach ($selectedStudents as $student) {
                // OUT entry
                GateEntry::create([
                    'tenant_id' => $this->tenant->id,
                    'student_id' => $student->id,
                    'hostel_id' => $hostel->id,
                    'direction' => 'OUT',
                    'method' => ['qr', 'search', 'otp'][array_rand(['qr', 'search', 'otp'])],
                    'occurred_at' => now()->subHours(rand(2, 6)),
                    'device_id' => 'DEMO-TABLET-01',
                    'approved_outpass_id' => OutPass::where('student_id', $student->id)->where('status', 'Approved')->first()?->id,
                ]);

                // Some have returned (IN entry)
                if (rand(0, 1)) {
                    GateEntry::create([
                        'tenant_id' => $this->tenant->id,
                        'student_id' => $student->id,
                        'hostel_id' => $hostel->id,
                        'direction' => 'IN',
                        'method' => 'qr',
                        'occurred_at' => now()->subHours(rand(1, 3)),
                        'device_id' => 'DEMO-TABLET-01',
                    ]);
                }
            }
        }
    }

    protected function createGateDevices(): void
    {
        GateDevice::create([
            'tenant_id' => $this->tenant->id,
            'hostel_id' => $this->hostelMale->id,
            'device_uuid' => 'DEMO-TABLET-01',
            'device_name' => 'Main Gate Tablet 1',
            'last_heartbeat_at' => now()->subMinutes(5),
            'app_version' => '1.0.0',
        ]);

        GateDevice::create([
            'tenant_id' => $this->tenant->id,
            'hostel_id' => $this->hostelFemale->id,
            'device_uuid' => 'DEMO-TABLET-02',
            'device_name' => 'Main Gate Tablet 2',
            'last_heartbeat_at' => now()->subHours(3),
            'app_version' => '1.0.0',
        ]);
    }

    protected function createVisitors(): void
    {
        foreach ([$this->hostelMale, $this->hostelFemale] as $hostel) {
            $students = $this->students["{$hostel->id}"] ?? [];
            $selectedStudents = array_slice($students, 0, 10);

            foreach ($selectedStudents as $index => $student) {
                $visitTime = now()->setTime(rand(16, 18), rand(0, 59));

                $status = match (true) {
                    $index < 5 => 'allowed',
                    $index < 8 => 'pending',
                    default => 'denied',
                };

                GuestVisit::create([
                    'tenant_id' => $this->tenant->id,
                    'student_id' => $student->id,
                    'hostel_id' => $hostel->id,
                    'visitor_name' => fake()->name(),
                    'visitor_phone' => '+9199'.fake()->numerify('########'),
                    'purpose' => ['Family Visit', 'Friend Visit', 'Official Work'][array_rand(['Family Visit', 'Friend Visit', 'Official Work'])],
                    'planned_date' => now()->format('Y-m-d'),
                    'planned_time' => $visitTime->format('H:i:s'),
                    'status' => $status,
                    'decided_by' => $status !== 'pending' ? $this->staff['Guard']->id : null,
                    'decided_at' => $status !== 'pending' ? now()->subMinutes(rand(10, 60)) : null,
                ]);
            }
        }
    }

    protected function createAttendance(): void
    {
        foreach ([$this->hostelMale, $this->hostelFemale] as $hostel) {
            $session = AttendanceSession::create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $hostel->id,
                'session_date' => now()->format('Y-m-d'),
                'open_time' => '21:30:00',
                'close_time' => '00:30:00',
                'status' => 'Open',
            ]);

            $students = $this->students["{$hostel->id}"] ?? [];
            $rooms = Room::where('hostel_id', $hostel->id)->take(8)->get();

            // Mark attendance for students in first 8 rooms
            foreach ($rooms as $roomIndex => $room) {
                $roomStudents = array_filter($students, function ($student) use ($room) {
                    return $student->room_allocations()
                        ->whereHas('roomBed', fn ($q) => $q->where('room_id', $room->id))
                        ->whereNull('effective_to')
                        ->exists();
                });

                if ($roomIndex < 5) {
                    // Fully marked rooms
                    foreach ($roomStudents as $student) {
                        AttendanceLog::create([
                            'tenant_id' => $this->tenant->id,
                            'session_id' => $session->id,
                            'student_id' => $student->id,
                            'mark' => ['Present', 'Absent'][array_rand(['Present', 'Absent'])],
                            'marked_at' => now()->subMinutes(rand(10, 60)),
                            'marked_by' => $this->staff['Warden']->id,
                        ]);
                    }
                } elseif ($roomIndex < 8) {
                    // Partially marked rooms
                    $markedCount = rand(1, count($roomStudents) - 1);
                    foreach (array_slice($roomStudents, 0, $markedCount) as $student) {
                        AttendanceLog::create([
                            'tenant_id' => $this->tenant->id,
                            'session_id' => $session->id,
                            'student_id' => $student->id,
                            'mark' => 'Present',
                            'marked_at' => now()->subMinutes(rand(10, 60)),
                            'marked_by' => $this->staff['Warden']->id,
                        ]);
                    }
                }
            }
        }
    }

    protected function createChecklistTemplates(): void
    {
        ChecklistTemplate::firstOrCreate([
            'tenant_id' => $this->tenant->id,
            'role' => 'Warden',
            'shift' => 'Morning',
            'title' => 'Warden Morning Checklist',
        ], [
            'tasks' => [
                ['code' => 'CHECK_MESS', 'label' => 'Inspect mess and food quality', 'evidence' => ['comment' => true, 'photo' => false]],
                ['code' => 'CHECK_CORRIDORS', 'label' => 'Check corridor cleanliness', 'evidence' => ['comment' => true, 'photo' => true]],
                ['code' => 'STUDENT_CONCERNS', 'label' => 'Review student concerns', 'evidence' => ['comment' => true, 'photo' => false]],
            ],
        ]);

        ChecklistTemplate::firstOrCreate([
            'tenant_id' => $this->tenant->id,
            'role' => 'HKSupervisor',
            'shift' => 'Morning',
            'title' => 'HK Daily Inspection',
        ], [
            'tasks' => [
                ['code' => 'FLOOR_CLEANING', 'label' => 'Verify floor cleaning completed', 'evidence' => ['comment' => true, 'photo' => true]],
                ['code' => 'BATHROOM_STATUS', 'label' => 'Check bathroom supplies', 'evidence' => ['comment' => true, 'photo' => false]],
                ['code' => 'WASTE_DISPOSAL', 'label' => 'Confirm waste disposal', 'evidence' => ['comment' => true, 'photo' => false]],
            ],
        ]);

        ChecklistTemplate::firstOrCreate([
            'tenant_id' => $this->tenant->id,
            'role' => 'RMSupervisor',
            'shift' => 'Morning',
            'title' => 'R&M Daily Round',
        ], [
            'tasks' => [
                ['code' => 'ELECTRICAL_CHECK', 'label' => 'Test electrical systems', 'evidence' => ['comment' => true, 'photo' => false]],
                ['code' => 'PLUMBING_CHECK', 'label' => 'Check for plumbing issues', 'evidence' => ['comment' => true, 'photo' => false]],
                ['code' => 'FURNITURE_REPAIR', 'label' => 'Identify furniture repairs needed', 'evidence' => ['comment' => true, 'photo' => true]],
            ],
        ]);
    }

    protected function createChecklistInstances(): void
    {
        $templates = ChecklistTemplate::where('tenant_id', $this->tenant->id)->get();

        foreach ($templates as $template) {
            $hostel = $template->role === 'Warden' ? $this->hostelMale : $this->hostelMale;

            $instance = ChecklistInstance::create([
                'tenant_id' => $this->tenant->id,
                'template_id' => $template->id,
                'hostel_id' => $hostel->id,
                'assigned_to' => $this->staff[$template->role]->id ?? $this->staff['Warden']->id,
                'for_date' => now()->format('Y-m-d'),
                'for_shift' => $template->shift,
                'status' => ['pending', 'submitted', 'approved'][array_rand(['pending', 'submitted', 'approved'])],
                'submitted_at' => rand(0, 1) ? now()->subHours(rand(1, 3)) : null,
                'reviewed_at' => null,
            ]);
        }
    }

    protected function createLaundry(): void
    {
        if (! $this->tenant->addon_laundry) {
            return;
        }

        $cycle = LaundryCycle::create([
            'tenant_id' => $this->tenant->id,
            'hostel_id' => $this->hostelMale->id,
            'name' => 'Weekly Cycle - Week 1',
            'pickup_date' => now()->format('Y-m-d'),
            'delivery_date' => now()->addDays(2)->format('Y-m-d'),
            'status' => 'active',
        ]);

        $students = array_slice($this->students["{$this->hostelMale->id}"] ?? [], 0, 8);

        foreach ($students as $student) {
            LaundryRequest::create([
                'tenant_id' => $this->tenant->id,
                'student_id' => $student->id,
                'hostel_id' => $this->hostelMale->id,
                'cycle_id' => $cycle->id,
                'status' => ['requested', 'processing', 'ready'][array_rand(['requested', 'processing', 'ready'])],
                'shirts' => rand(2, 5),
                'pants' => rand(1, 3),
                'jeans' => rand(0, 2),
                'others' => rand(0, 3),
                'total_weight_kg' => rand(2, 8),
                'bag_id' => 'BAG-'.str_pad((string) $student->id, 4, '0', STR_PAD_LEFT),
            ]);
        }
    }

    protected function createSports(): void
    {
        if (! $this->tenant->addon_sports) {
            return;
        }

        $event = SportsEvent::create([
            'tenant_id' => $this->tenant->id,
            'hostel_id' => $this->hostelMale->id,
            'name' => 'Inter-Hostel Cricket Tournament',
            'event_type' => 'tournament',
            'start_at' => now()->addDays(7)->setTime(10, 0, 0),
            'end_at' => now()->addDays(7)->setTime(17, 0, 0),
            'max_participants' => 50,
            'registration_deadline' => now()->addDays(5),
            'status' => 'open',
        ]);

        $students = array_slice($this->students["{$this->hostelMale->id}"] ?? [], 0, 10);

        foreach ($students as $student) {
            SportsEnrollment::create([
                'event_id' => $event->id,
                'student_id' => $student->id,
                'status' => 'confirmed',
                'enrolled_at' => now()->subDays(rand(1, 3)),
            ]);
        }

        // Equipment loans
        $students = array_slice($this->students["{$this->hostelMale->id}"] ?? [], 10, 5);

        foreach ($students as $student) {
            SportsEquipmentLoan::create([
                'tenant_id' => $this->tenant->id,
                'student_id' => $student->id,
                'hostel_id' => $this->hostelMale->id,
                'equipment_name' => ['Cricket Bat', 'Football', 'Badminton Racket'][array_rand(['Cricket Bat', 'Football', 'Badminton Racket'])],
                'quantity' => 1,
                'issued_at' => now()->subDays(rand(1, 5)),
                'due_at' => now()->addDays(rand(1, 7)),
                'status' => 'active',
            ]);
        }
    }

    protected function createNotices(): void
    {
        $hostels = [$this->hostelMale, $this->hostelFemale];

        foreach ($hostels as $hostel) {
            Notice::create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $hostel->id,
                'audience' => 'Students',
                'title' => 'Upcoming Cultural Event',
                'content' => 'Join us for the annual cultural fest next weekend. Registration open!',
                'start_at' => now()->subDays(1),
                'end_at' => now()->addDays(7),
            ]);

            Notice::create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $hostel->id,
                'audience' => 'Both',
                'title' => 'Maintenance Schedule',
                'content' => 'Water supply will be interrupted on Sunday from 10 AM to 2 PM for tank cleaning.',
                'start_at' => now(),
                'end_at' => now()->addDays(3),
            ]);

            Notice::create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $hostel->id,
                'audience' => 'Staff',
                'title' => 'Staff Meeting',
                'content' => 'All staff members are requested to attend the monthly review meeting.',
                'start_at' => now()->subHours(2),
                'end_at' => now()->addHours(22),
            ]);
        }
    }
}

