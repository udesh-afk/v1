<?php

namespace Database\Seeders;

use App\Models\Hostel;
use App\Models\Incident;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoIncidentsSeeder extends Seeder
{
    public function run(): void
    {
        $tenants = Tenant::whereIn('code', ['STXAV', 'NIT', 'CHRIST', 'ANNA', 'DCA'])->get();
        $totalCreated = 0;

        foreach ($tenants as $tenant) {
            $this->command->info("\n🚨 Creating incidents for {$tenant->name}...");
            
            $tenant->run(function () use ($tenant, &$totalCreated) {
                $hostels = Hostel::all();
                $students = Student::limit(15)->get();
                $staff = User::on('pgsql')
                    ->where('tenant_id', $tenant->id)
                    ->where('kind', 'staff')
                    ->limit(5)
                    ->get();
                
                if ($hostels->isEmpty() || $students->isEmpty()) {
                    $this->command->warn("  ⚠️  Insufficient data for {$tenant->name}, skipping...");
                    return;
                }

                $types = [Incident::TYPE_LATE_RETURN, Incident::TYPE_MISSED_ATTENDANCE, Incident::TYPE_EMERGENCY_EXIT, Incident::TYPE_SECURITY];
                $statuses = ['Open', 'Closed'];

                // Create 10 incidents per tenant
                for ($i = 0; $i < 10; $i++) {
                    $type = $types[array_rand($types)];
                    $status = $statuses[array_rand($statuses)];
                    $opener = $staff->isNotEmpty() ? $staff->random() : null;
                    
                    $notes = [
                        Incident::TYPE_LATE_RETURN => 'Student returned after curfew time at ' . now()->subDays(rand(1, 10))->setHours(23, rand(30, 59))->format('H:i'),
                        Incident::TYPE_MISSED_ATTENDANCE => 'Student was absent during attendance check on ' . now()->subDays(rand(1, 10))->format('Y-m-d'),
                        Incident::TYPE_EMERGENCY_EXIT => 'Emergency exit taken for medical reasons. Family informed.',
                        Incident::TYPE_SECURITY => 'Security concern reported by hostel guard. Matter under investigation.',
                    ];

                    Incident::create([
                        'hostel_id' => $hostels->random()->id,
                        'type' => $type,
                        'student_id' => $students->random()->id,
                        'note' => $notes[$type] ?? 'Incident recorded',
                        'status' => $status,
                        'opened_by' => $opener?->id,
                        'opened_at' => now()->subDays(rand(1, 15)),
                        'closed_by' => $status === 'Closed' && $opener ? $opener->id : null,
                        'closed_at' => $status === 'Closed' ? now()->subDays(rand(0, 5)) : null,
                        'closure_note' => $status === 'Closed' ? 'Matter resolved. No further action required.' : null,
                    ]);

                    $totalCreated++;
                }

                $this->command->info("  ✅ Created 10 incidents for {$tenant->name}");
            });
        }

        $this->command->info("\n✅ Demo incidents seeding complete!");
        $this->command->info("Total incidents created: {$totalCreated}");
    }
}

