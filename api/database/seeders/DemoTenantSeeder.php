<?php

namespace Database\Seeders;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Domain\Checklists\Models\ChecklistTemplate;
use App\Domain\Gate\Models\GateDevice;
use App\Models\Domain\OutPass\OutPass;
use App\Domain\Tickets\Models\Ticket;
use App\Domain\Tickets\Models\TicketComment;
use App\Domain\Visitors\Models\GuestVisit;
use App\Models\AttendanceLog;
use App\Models\AttendanceMark;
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
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DemoTenantSeeder extends Seeder
{
    protected Tenant $tenant;
    protected Campus $campus;
    protected Hostel $hostelMale;
    protected Hostel $hostelFemale;
    protected array $staff = [];
    protected array $students = [];
    protected array $rooms = [];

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
        $this->createTickets();
        
        // P1 Mobile UX Demo Data
        $this->createP1StudentOutPasses();
        $this->createP1AttendanceSession();
        $this->createP1SupervisorTickets();

        $this->command->info('✅ Demo data created successfully!');
        $this->command->info('📧 Login credentials written to docs/demo/DemoCredentials_v1.2.md');
    }

    protected function createTenant(): void
    {
        $this->tenant = Tenant::factory()->create([
            'code' => 'DEMO-COLLEGE',
            'name' => 'Demo College Hostel',
            'addon_security' => true,
            'addon_sports' => true,
            'addon_laundry' => true,
            'settings' => [
                'payments_s3' => true,
                'sms_events' => ['outpass_approved', 'attendance_missed'],
                'checklists_module' => true,
                'gate_device_enforcement' => false,
            ],
        ]);
    }

    protected function createStaff(): void
    {
        $staffData = [
            ['name' => 'Super Admin', 'phone' => '+919900000001', 'email' => 'super@demo.map.ac.in', 'kind' => 'Super Admin', 'role' => 'Super Admin'],
            ['name' => 'Campus Manager Demo', 'phone' => '+919900000002', 'email' => 'campus@demo.map.ac.in', 'kind' => 'CampusManager', 'role' => 'Campus Manager'],
            ['name' => 'Rector Demo', 'phone' => '+919900000003', 'email' => 'rector@demo.map.ac.in', 'kind' => 'Rector', 'role' => 'Rector'],
            ['name' => 'Warden H1 Demo', 'phone' => '+919900000004', 'email' => 'warden.h1@demo.map.ac.in', 'kind' => 'Warden', 'role' => 'Warden'],
            ['name' => 'Warden H2 Demo', 'phone' => '+919900000005', 'email' => 'warden.h2@demo.map.ac.in', 'kind' => 'Warden', 'role' => 'Warden'],
            ['name' => 'HK Supervisor Demo', 'phone' => '+919900000006', 'email' => 'hk@demo.map.ac.in', 'kind' => 'HKSupervisor', 'role' => 'HK Supervisor'],
            ['name' => 'RM Supervisor Demo', 'phone' => '+919900000007', 'email' => 'rm@demo.map.ac.in', 'kind' => 'RMSupervisor', 'role' => 'RM Supervisor'],
            ['name' => 'Guard Demo', 'phone' => '+919900000008', 'email' => 'guard@demo.map.ac.in', 'kind' => 'Guard', 'role' => 'Guard'],
            ['name' => 'Laundry Manager Demo', 'phone' => '+919900000009', 'email' => 'laundry@demo.map.ac.in', 'kind' => 'LaundryManager', 'role' => 'Laundry Manager'],
            ['name' => 'Sports Manager Demo', 'phone' => '+919900000010', 'email' => 'sports@demo.map.ac.in', 'kind' => 'SportsManager', 'role' => 'Sports Manager'],
        ];

        foreach ($staffData as $data) {
            $user = User::factory()->create([
                'tenant_id' => $this->tenant->id,
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'kind' => $data['kind'],
                'password' => Hash::make('demo123'),
            ]);

            $user->assignRole($data['role']);
            $this->staff[$data['kind']] = $user;
        }
    }

    protected function createCampusAndHostels(): void
    {
        $this->campus = Campus::factory()->create([
            'tenant_id' => $this->tenant->id,
            'code' => 'MAIN',
            'name' => 'Main Campus',
            'address' => [
                'line1' => '123 University Road',
                'city' => 'Bangalore',
                'state' => 'Karnataka',
                'pincode' => '560001',
            ],
        ]);

        $this->hostelMale = Hostel::factory()->create([
            'tenant_id' => $this->tenant->id,
            'campus_id' => $this->campus->id,
            'code' => 'H1',
            'name' => 'Hostel 1 (Boys)',
            'gender_mode' => 'Male',
            'curfew_time' => '22:30:00',
            'overnight_enabled' => false,
            'visiting_start' => '16:00:00',
            'visiting_end' => '19:00:00',
            'settings' => [],
        ]);

        $this->hostelFemale = Hostel::factory()->create([
            'tenant_id' => $this->tenant->id,
            'campus_id' => $this->campus->id,
            'code' => 'H2',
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
                            'tenant_id' => $this->tenant->id,
                            'hostel_id' => $hostel->id,
                            'number' => str_pad((string) $roomNum, 3, '0', STR_PAD_LEFT),
                        ], [
                            'campus_id' => $this->campus->id,
                            'block_code' => $block,
                            'floor_code' => $floor,
                            'capacity' => 3,
                            'is_active' => true,
                        ]);

                        $this->rooms[] = $room;

                        for ($bedNum = 0; $bedNum < $bedsPerRoom; $bedNum++) {
                            RoomBed::firstOrCreate([
                                'tenant_id' => $this->tenant->id,
                                'room_id' => $room->id,
                                'code' => chr(65 + $bedNum), // A, B, C
                            ], [
                                'hostel_id' => $hostel->id,
                                'status' => 'available',
                            ]);
                        }
                    }
                }
            }
        }
    }

    protected function createStudents(): void
    {
        // Create male students for male hostel
        for ($i = 1; $i <= 75; $i++) {
            $student = Student::factory()->create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $this->hostelMale->id,
            ]);
            
            // Assign Student role
            $student->user->assignRole('Student');
            
            // Set password for first few students for testing
            if ($i <= 5) {
                $student->user->password = bcrypt('demo123');
                $student->user->save();
            }
            
            $this->students[] = $student;
        }

        // Create female students for female hostel
        for ($i = 1; $i <= 75; $i++) {
            $student = Student::factory()->create([
                    'tenant_id' => $this->tenant->id,
                'hostel_id' => $this->hostelFemale->id,
            ]);
            
            // Assign Student role
            $student->user->assignRole('Student');
            
            // Set password for first few students for testing
            if ($i <= 5) {
                $student->user->password = bcrypt('demo123');
                $student->user->save();
            }
            
            $this->students[] = $student;
        }
    }

    protected function allocateStudents(): void
    {
        DB::transaction(function () {
            foreach ($this->students as $student) {
                $availableBed = RoomBed::where('tenant_id', $this->tenant->id)
                    ->where('hostel_id', $student['hostel_id'])
                    ->where('status', 'available')
                    ->whereDoesntHave('allocations', function ($query) {
                        $query->where('is_active', true);
                    })
                    ->first();
                
                if ($availableBed) {
                    // Mark bed as occupied
                    $availableBed->update(['status' => 'occupied', 'occupied_at' => now()]);

                    // Create allocation
                    RoomAllocation::create([
                        'tenant_id' => $this->tenant->id,
                        'student_id' => $student['id'],
                        'room_bed_id' => $availableBed->id,
                        'hostel_id' => $student['hostel_id'],
                        'is_active' => true,
                        'effective_from' => now(),
                    ]);
                }
            }
        });
    }

    protected function createOutPasses(): void
    {
        $today = now('Asia/Kolkata');
        $yesterday = $today->copy()->subDay();

        // Get hostels that Guard has access to (first 2 hostels)
        $guardHostels = Hostel::where('tenant_id', $this->tenant->id)->take(2)->get();
        $allHostels = Hostel::where('tenant_id', $this->tenant->id)->get();

        // Create out-passes for today (mix of approved/pending)
        // Ensure some are for Guard's accessible hostels
        for ($i = 0; $i < 15; $i++) {
            OutPass::factory()->create([
                    'tenant_id' => $this->tenant->id,
                'hostel_id' => $guardHostels->random()->id,
                'status' => 'approved',
                'decided_at' => $today,
                'decision_by' => $this->staff['Rector']->id,
                'valid_until' => $today->copy()->addHours(8),
            ]);
        }

        for ($i = 0; $i < 10; $i++) {
            OutPass::factory()->create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $allHostels->random()->id,
                'status' => 'approved',
                'decided_at' => $today,
                'decision_by' => $this->staff['Rector']->id,
                'valid_until' => $today->copy()->addHours(12),
            ]);
        }

        for ($i = 0; $i < 15; $i++) {
            OutPass::factory()->create([
                    'tenant_id' => $this->tenant->id,
                'hostel_id' => $allHostels->random()->id,
                'status' => 'pending',
                'valid_until' => $today->copy()->addDay()->addHours(12),
            ]);
        }

        // Create some late returns from yesterday
        for ($i = 0; $i < 10; $i++) {
            OutPass::factory()->create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $allHostels->random()->id,
                'status' => 'approved',
                'decided_at' => $yesterday,
                'decision_by' => $this->staff['Rector']->id,
                'valid_until' => $yesterday->copy()->addHours(12),
            ]);
        }
    }

    protected function createGateEntries(): void
    {
        $today = now();

        // Create gate entries for today
        GateEntry::factory(30)->create([
                    'tenant_id' => $this->tenant->id,
            'event' => 'exit',
            'occurred_at' => $today->copy()->subHours(rand(1, 8)),
        ]);

        GateEntry::factory(15)->create([
                        'tenant_id' => $this->tenant->id,
            'event' => 'entry',
            'occurred_at' => $today->copy()->subHours(rand(1, 4)),
        ]);
    }

    protected function createGateDevices(): void
    {
        GateDevice::create([
            'tenant_id' => $this->tenant->id,
            'device_uuid' => 'DEMO-TABLET-01',
            'name' => 'Main Gate Tablet',
            'hostel_id' => $this->hostelMale->id,
            'is_active' => true,
            'last_seen_at' => now(),
            'enrolled_at' => now(),
        ]);

        GateDevice::create([
            'tenant_id' => $this->tenant->id,
            'device_uuid' => 'DEMO-TABLET-02',
            'name' => 'Secondary Gate Tablet',
            'hostel_id' => $this->hostelFemale->id,
            'is_active' => false,
            'last_seen_at' => now()->subHours(2),
            'enrolled_at' => now()->subHours(2),
        ]);
    }

    protected function createVisitors(): void
    {
        $today = now();

        // Get some students for visitor creation
        $students = Student::where('tenant_id', $this->tenant->id)->take(25)->get();
        
        // Create allowed visitors
        for ($i = 0; $i < 15; $i++) {
            $student = $students->random();
            GuestVisit::create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $student->hostel_id,
                'student_id' => $student->id,
                'name' => fake()->name(),
                'phone' => fake()->e164PhoneNumber(),
                'whom_to_meet' => $student->user->name ?? 'Student',
                'visit_date' => $today->format('Y-m-d'),
                'status' => 'allowed',
                'created_by_user_id' => $this->staff['Guard']->id,
                'allowed_by_user_id' => $this->staff['Guard']->id,
                'allowed_at' => $today->copy()->subHours(2),
            ]);
        }

        // Create pre-registered visitors
        for ($i = 0; $i < 3; $i++) {
            $student = $students->random();
                GuestVisit::create([
                    'tenant_id' => $this->tenant->id,
                'hostel_id' => $student->hostel_id,
                    'student_id' => $student->id,
                'name' => fake()->name(),
                'phone' => fake()->e164PhoneNumber(),
                'whom_to_meet' => $student->user->name ?? 'Student',
                'visit_date' => $today->format('Y-m-d'),
                'status' => 'pre_registered',
                'created_by_user_id' => $this->staff['Guard']->id,
            ]);
        }

        // Create denied visitors
        for ($i = 0; $i < 7; $i++) {
            $student = $students->random();
            GuestVisit::create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $student->hostel_id,
                'student_id' => $student->id,
                'name' => fake()->name(),
                'phone' => fake()->e164PhoneNumber(),
                'whom_to_meet' => $student->user->name ?? 'Student',
                'visit_date' => $today->format('Y-m-d'),
                'status' => 'denied',
                'created_by_user_id' => $this->staff['Guard']->id,
                'denied_by_user_id' => $this->staff['Guard']->id,
                'denied_at' => $today->copy()->subHours(1),
            ]);
        }
    }

    protected function createAttendance(): void
    {
        $today = now();

        // Create attendance sessions for both hostels
        foreach ([$this->hostelMale, $this->hostelFemale] as $hostel) {
            $session = AttendanceSession::factory()->create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $hostel->id,
                'name' => 'Night Check - ' . $hostel->name,
                'kind' => 'night_check',
                'scheduled_at' => $today->copy()->setTime(22, 30),
                'status' => 'open',
            ]);

            // Mark attendance for some students
            $students = Student::where('tenant_id', $this->tenant->id)
                ->where('hostel_id', $hostel->id)
                ->take(30)
                ->get();

            foreach ($students as $student) {
                        AttendanceLog::create([
                            'tenant_id' => $this->tenant->id,
                    'attendance_session_id' => $session->id,
                            'student_id' => $student->id,
                    'status' => fake()->randomElement(['present', 'absent', 'late']),
                    'marked_at' => $today->copy()->subHours(1),
                            'marked_by' => $this->staff['Warden']->id,
                        ]);
            }
        }
    }

    protected function createChecklistTemplates(): void
    {
        ChecklistTemplate::create([
            'tenant_id' => $this->tenant->id,
            'title' => 'Daily Housekeeping',
            'role' => 'HK Supervisor',
            'tasks' => [
                ['name' => 'Clean bathrooms', 'required' => true],
                ['name' => 'Vacuum floors', 'required' => true],
                ['name' => 'Empty trash', 'required' => false],
            ],
            'created_by_user_id' => $this->staff['HKSupervisor']->id,
        ]);

        ChecklistTemplate::create([
            'tenant_id' => $this->tenant->id,
            'title' => 'Maintenance Check',
            'role' => 'RM Supervisor',
            'tasks' => [
                ['name' => 'Check electrical outlets', 'required' => true],
                ['name' => 'Test water pressure', 'required' => true],
                ['name' => 'Inspect windows', 'required' => false],
            ],
            'created_by_user_id' => $this->staff['RMSupervisor']->id,
        ]);
    }

    protected function createChecklistInstances(): void
    {
        $today = now();

        ChecklistInstance::create([
            'tenant_id' => $this->tenant->id,
            'template_id' => ChecklistTemplate::first()->id,
            'date' => $today->format('Y-m-d'),
            'shift' => 'Daily',
            'role' => 'HK Supervisor',
            'assignee_user_id' => $this->staff['HKSupervisor']->id,
            'status' => 'Completed',
            'total_tasks' => 3,
            'completed_tasks' => 3,
            'submitted_at' => $today->copy()->subHour(),
            'manager_user_id' => $this->staff['CampusManager']->id,
            'manager_note' => 'Approved',
            'reviewed_at' => $today->copy()->subMinutes(30),
        ]);

        ChecklistInstance::create([
                'tenant_id' => $this->tenant->id,
            'template_id' => ChecklistTemplate::skip(1)->first()->id,
            'date' => $today->format('Y-m-d'),
            'shift' => 'Daily',
            'role' => 'RM Supervisor',
            'assignee_user_id' => $this->staff['RMSupervisor']->id,
            'status' => 'Pending',
            'total_tasks' => 3,
            'completed_tasks' => 0,
        ]);
    }

    protected function createLaundry(): void
    {
        LaundryCycle::factory()->create([
            'tenant_id' => $this->tenant->id,
            'hostel_id' => $this->hostelMale->id,
            'machine_label' => 'WASH-01',
            'status' => 'in_progress',
        ]);

        // Create laundry requests for some students
        $students = Student::where('tenant_id', $this->tenant->id)->take(8)->get();
        foreach ($students as $student) {
            LaundryRequest::factory()->create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $student->hostel_id,
                'student_id' => $student->id,
                'status' => 'washing',
            ]);
        }
    }

    protected function createSports(): void
    {
        SportsEvent::factory()->create([
            'tenant_id' => $this->tenant->id,
            'sport' => 'Basketball',
            'name' => 'Basketball Tournament',
            'scheduled_at' => now()->addDays(3),
            'venue' => 'Sports Complex',
            'capacity' => 20,
        ]);

        // Create sports enrollments for some students
        $students = Student::where('tenant_id', $this->tenant->id)->take(10)->get();
        foreach ($students as $student) {
            SportsEnrollment::factory()->create([
                'tenant_id' => $this->tenant->id,
                'student_id' => $student->id,
                'status' => 'registered',
            ]);
        }

        // Create equipment loans for some students
        $students = Student::where('tenant_id', $this->tenant->id)->take(5)->get();
        foreach ($students as $student) {
            SportsEquipmentLoan::factory()->create([
                'tenant_id' => $this->tenant->id,
                'student_id' => $student->id,
                'item_name' => fake()->randomElement(['Basketball', 'Tennis Racket', 'Cricket Bat']),
                'checked_out_at' => now()->subDays(2),
                'due_at' => now()->addDays(3),
            ]);
        }
    }

    protected function createNotices(): void
    {
        $today = now();

        Notice::factory(5)->create([
                'tenant_id' => $this->tenant->id,
            'status' => 'published',
            'publish_at' => $today->copy()->subHours(2),
            'published_at' => $today->copy()->subHours(2),
            'expires_at' => $today->copy()->addDays(7),
            'audience' => 'all_students',
        ]);

        Notice::factory()->create([
                'tenant_id' => $this->tenant->id,
            'status' => 'published',
            'publish_at' => $today->copy()->subHours(2),
            'published_at' => $today->copy()->subHours(2),
            'expires_at' => $today->copy()->addDays(7),
            'audience' => 'all_students',
        ]);
    }

    protected function createTickets(): void
    {
        $categories = ['housekeeping', 'maintenance', 'security', 'laundry', 'other'];
        $statuses = ['open', 'in_progress', 'on_hold', 'resolved', 'closed'];

        // Create 20 tickets with mixed statuses
        for ($i = 0; $i < 20; $i++) {
            $ticket = Ticket::factory()->create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => fake()->randomElement([$this->hostelMale->id, $this->hostelFemale->id]),
                'category' => fake()->randomElement($categories),
                'status' => fake()->randomElement($statuses),
                'assignee_user_id' => fake()->randomElement([
                    $this->staff['HKSupervisor']->id,
                    $this->staff['RMSupervisor']->id,
                ]),
                'created_by_user_id' => fake()->randomElement([
                    $this->staff['HKSupervisor']->id,
                    $this->staff['RMSupervisor']->id,
                ]),
            ]);

            // Add comments to 25-30% of tickets
            if (fake()->boolean(27)) {
                TicketComment::factory()->create([
                    'ticket_id' => $ticket->id,
                    'body' => fake()->sentence(),
                    'user_id' => fake()->randomElement([
                        $this->staff['HKSupervisor']->id,
                        $this->staff['RMSupervisor']->id,
                    ]),
                ]);
            }
        }
    }

    /**
     * P1 Mobile UX Demo Data
     */
    protected function createP1StudentOutPasses(): void
    {
        $this->command->info('📱 Creating P1 Student out-passes...');
        
        // Get first 4 passworded students for P1 testing
        $passwordedStudents = collect($this->students)->take(4);
        
        foreach ($passwordedStudents as $student) {
            // Create today's out-pass for each student
            OutPass::factory()->create([
                'tenant_id' => $this->tenant->id,
                'hostel_id' => $student->hostel_id,
                'student_id' => $student->id,
                'reason' => fake()->randomElement(['normal', 'leave', 'sick']),
                'overnight' => fake()->boolean(20), // 20% overnight
                'status' => fake()->randomElement(['pending', 'approved']),
                'requested_at' => now('Asia/Kolkata'),
                'valid_until' => now('Asia/Kolkata')->addHours(8),
                'note' => fake()->optional(0.3)->sentence(),
            ]);
        }
    }

    protected function createP1AttendanceSession(): void
    {
        $this->command->info('📱 Creating P1 attendance session...');
        
        // Create an open attendance session for today
        $session = AttendanceSession::factory()->create([
            'tenant_id' => $this->tenant->id,
            'hostel_id' => $this->hostelMale->id,
            'name' => 'P1 Mobile UX Test Session',
            'kind' => 'night_check',
            'scheduled_at' => now('Asia/Kolkata'),
            'status' => 'open',
            'metadata' => [
                'open_at' => now('Asia/Kolkata')->subHour()->toISOString(),
                'close_at' => now('Asia/Kolkata')->addHours(2)->toISOString(),
                'session_date' => now('Asia/Kolkata')->toDateString(),
            ],
        ]);

        // Get 2 rooms for partial marking
        $rooms = Room::where('hostel_id', $this->hostelMale->id)->take(2)->get();
        
        foreach ($rooms as $room) {
            $beds = $room->beds()->where('status', 'occupied')->get();
            
            foreach ($beds as $bed) {
                if ($bed->student) {
                    // Mark some students as present, some as absent
                    $status = fake()->randomElement(['present', 'absent']);
                    
                    AttendanceMark::factory()->create([
                        'tenant_id' => $this->tenant->id,
                        'attendance_session_id' => $session->id,
                        'student_id' => $bed->student->id,
                        'room_id' => $room->id,
                        'status' => $status,
                        'marked_at' => now('Asia/Kolkata'),
                        'marked_by' => $this->staff['Warden']->id,
                        ]);
                    }
                }
            }
        }

    protected function createP1SupervisorTickets(): void
    {
        $this->command->info('📱 Creating P1 supervisor tickets...');
        
        // Create 6 tickets with mix of statuses and assignments
        for ($i = 0; $i < 6; $i++) {
            $status = fake()->randomElement(['open', 'in_progress']);
            $assignedTo = fake()->optional(0.6)->randomElement([
                $this->staff['HKSupervisor']->id,
                $this->staff['RMSupervisor']->id,
            ]);
            
            $ticket = Ticket::factory()->create([
                'tenant_id' => $this->tenant->id,
                'title' => 'P1 Mobile Test Ticket #' . ($i + 1),
                'description' => 'This is a test ticket created for P1 mobile UX testing.',
                'priority' => fake()->randomElement(['low', 'medium', 'high']),
                'status' => $status,
                'category' => fake()->randomElement(['housekeeping', 'maintenance', 'security', 'laundry', 'other']),
                'assignee_user_id' => $assignedTo,
                'created_by_user_id' => $this->staff['CampusManager']->id,
            ]);

            // Add comments to some tickets
            if (fake()->boolean(40)) {
                TicketComment::factory()->create([
                    'ticket_id' => $ticket->id,
                    'body' => 'P1 test comment for mobile UX validation.',
                    'user_id' => $assignedTo ?? $this->staff['HKSupervisor']->id,
                ]);
            }
        }
    }
}