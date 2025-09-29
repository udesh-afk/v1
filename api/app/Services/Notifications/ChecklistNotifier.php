<?php

namespace App\Services\Notifications;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class ChecklistNotifier
{
    public function reminder(ChecklistInstance $instance, string $phase): void
    {
        Log::info('checklist.reminder', [
            'instance_id' => $instance->id,
            'phase' => $phase,
        ]);
    }

    public function escalation(ChecklistInstance $instance, User $manager): void
    {
        Log::warning('checklist.escalated', [
            'instance_id' => $instance->id,
            'manager_id' => $manager->id,
        ]);
    }

    public function sentBack(ChecklistInstance $instance, ?string $note = null): void
    {
        Log::info('checklist.sent_back_notification', [
            'instance_id' => $instance->id,
            'note' => $note,
        ]);
    }
}

