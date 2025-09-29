<?php

namespace Tests\Feature\Checklists;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ChecklistReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_manager_can_approve_and_send_back(): void
    {
        config(['features.checklists_module' => true]);

        $tenant = Tenant::factory()->create();
        $assignee = User::factory()->create(['tenant_id' => $tenant->id]);
        $manager = User::factory()->create(['tenant_id' => $tenant->id]);
        $manager->assignRole('Campus Manager');

        $instance = ChecklistInstance::factory()->create([
            'tenant_id' => $tenant->id,
            'assignee_user_id' => $assignee->id,
            'status' => ChecklistInstance::STATUS_SUBMITTED,
        ]);

        Sanctum::actingAs($manager, ['*']);

        $this->postJson("/api/v1/checklists/{$instance->id}/approve")
            ->assertOk()
            ->assertJson(['status' => ChecklistInstance::STATUS_APPROVED]);

        $this->postJson("/api/v1/checklists/{$instance->id}/send-back", ['note' => 'Fix item'])
            ->assertOk()
            ->assertJson([
                'status' => ChecklistInstance::STATUS_SENT_BACK,
                'manager_note' => 'Fix item',
            ]);

        Sanctum::actingAs($assignee, ['*']);
        $this->postJson("/api/v1/checklists/{$instance->id}/approve")->assertForbidden();
    }
}

