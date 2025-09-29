<?php

namespace Tests\Feature\Checklists;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Domain\Checklists\Models\ChecklistTemplate;
use App\Jobs\ChecklistEscalationJob;
use App\Jobs\ChecklistReminderJob;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class ChecklistReminderTest extends TestCase
{
    use RefreshDatabase;

    public function test_reminders_and_escalation_are_triggered(): void
    {
        config(['features.checklists_module' => true]);

        $tenant = Tenant::factory()->create();
        $assignee = User::factory()->create(['tenant_id' => $tenant->id]);
        $assignee->assignRole('Warden');

        $template = ChecklistTemplate::query()->create([
            'tenant_id' => $tenant->id,
            'role' => 'Warden',
            'title' => 'Daily Checklist',
            'tasks' => [
                ['code' => 'a', 'label' => 'Task A'],
            ],
            'active' => true,
            'created_by_user_id' => $assignee->id,
        ]);

        $instance = ChecklistInstance::query()->create([
            'tenant_id' => $tenant->id,
            'template_id' => $template->id,
            'assignee_user_id' => $assignee->id,
            'role' => 'Warden',
            'status' => ChecklistInstance::STATUS_PENDING,
            'total_tasks' => 1,
            'completed_tasks' => 0,
            'date' => Carbon::now('Asia/Kolkata')->toDateString(),
            'shift' => 'Daily',
        ]);

        Log::spy();

        Carbon::setTestNow(Carbon::now('Asia/Kolkata')->setTime(20, 0));
        (new ChecklistReminderJob())->handle(app(\App\Services\Notifications\ChecklistNotifier::class));
        Log::shouldHaveReceived('info')->withArgs(fn ($message) => $message === 'checklist.reminder');

        Carbon::setTestNow(Carbon::now('Asia/Kolkata')->setTime(20, 45));
        (new ChecklistReminderJob())->handle(app(\App\Services\Notifications\ChecklistNotifier::class));
        Log::shouldHaveReceived('info')->withArgs(fn ($message) => $message === 'checklist.reminder');

        Carbon::setTestNow(Carbon::now('Asia/Kolkata')->setTime(22, 0));
        (new ChecklistEscalationJob())->handle(app(\App\Services\Notifications\ChecklistNotifier::class));
        Log::shouldHaveReceived('warning');
    }
}

