<?php

namespace Database\Factories\Domain\Checklists;

use App\Domain\Checklists\Models\ChecklistTemplate;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ChecklistTemplateFactory extends Factory
{
    protected $model = ChecklistTemplate::class;

    public function definition(): array
    {
        $tenant = Tenant::factory()->create();
        $creator = User::factory()->create(['tenant_id' => $tenant->id]);

        return [
            'tenant_id' => $tenant->id,
            'role' => 'Warden',
            'title' => 'Daily Checklist',
            'tasks' => [
                ['code' => 'a', 'label' => 'Task A'],
            ],
            'active' => true,
            'created_by_user_id' => $creator->id,
        ];
    }
}

