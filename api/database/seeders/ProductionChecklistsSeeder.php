<?php

namespace Database\Seeders;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Domain\Checklists\Models\ChecklistTemplate;
use App\Models\Hostel;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Production Checklists Seeder
 * 
 * Creates checklist templates and instances.
 */
class ProductionChecklistsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->command->info('✅ Creating checklists for each tenant...');

        $tenants = Tenant::all();
        $totalTemplates = 0;
        $totalInstances = 0;

        foreach ($tenants as $tenant) {
            $this->command->info("\n📋 Creating checklists for {$tenant->name}...");
            
            $hostels = Hostel::where('tenant_id', $tenant->id)->get();
            
            if ($hostels->isEmpty()) {
                $this->command->warn("  ⚠️  No hostels found for {$tenant->name}, skipping...");
                continue;
            }

            // Get supervisors
            $supervisors = User::where('tenant_id', $tenant->id)
                ->whereHas('roles', function ($q) {
                    $q->whereIn('name', ['HK Supervisor', 'RM Supervisor']);
                })
                ->get();

            if ($supervisors->isEmpty()) {
                $this->command->warn("  ⚠️  No supervisors found for {$tenant->name}, skipping...");
                continue;
            }

            // Create templates
            $templates = [
                [
                    'role' => 'HK Supervisor',
                    'shift' => 'morning',
                    'title' => 'Morning Housekeeping Checklist',
                    'tasks' => [
                        ['id' => 1, 'label' => 'Clean common areas', 'evidence' => ['comment' => false, 'photo' => false]],
                        ['id' => 2, 'label' => 'Check bathroom supplies', 'evidence' => ['comment' => false, 'photo' => false]],
                        ['id' => 3, 'label' => 'Empty trash bins', 'evidence' => ['comment' => false, 'photo' => false]],
                    ],
                ],
                [
                    'role' => 'RM Supervisor',
                    'shift' => 'morning',
                    'title' => 'Morning Maintenance Checklist',
                    'tasks' => [
                        ['id' => 1, 'label' => 'Check electrical systems', 'evidence' => ['comment' => true, 'photo' => false]],
                        ['id' => 2, 'label' => 'Inspect plumbing', 'evidence' => ['comment' => true, 'photo' => false]],
                        ['id' => 3, 'label' => 'Test fire safety equipment', 'evidence' => ['comment' => true, 'photo' => true]],
                    ],
                ],
            ];

            foreach ($templates as $templateData) {
                $template = ChecklistTemplate::create([
                    'role' => $templateData['role'],
                    'shift' => $templateData['shift'],
                    'title' => $templateData['title'],
                    'tasks' => $templateData['tasks'],
                ]);

                $totalTemplates++;

                // Create instances for past 7 days
                $roleSupervisors = $supervisors->filter(function ($s) use ($templateData) {
                    return $s->hasRole($templateData['role']);
                });

                if ($roleSupervisors->isNotEmpty()) {
                    for ($day = 0; $day < 7; $day++) {
                        $date = now()->subDays($day);
                        $supervisor = $roleSupervisors->random();
                        $status = $day < 2 ? 'submitted' : (rand(1, 10) > 3 ? 'submitted' : 'pending');

                        $instance = ChecklistInstance::create([
                            'template_id' => $template->id,
                            'staff_id' => $supervisor->id,
                            'date' => $date,
                            'shift' => $templateData['shift'],
                            'status' => $status,
                        ]);

                        $totalInstances++;
                    }
                }
            }

            $this->command->info("  ✅ Created checklists for {$tenant->name}");
        }

        $this->command->info("\n✅ Production checklists seeding complete!");
        $this->command->info("Total templates created: {$totalTemplates}");
        $this->command->info("Total instances created: {$totalInstances}");
    }
}

