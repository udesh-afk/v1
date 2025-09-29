<?php

namespace App\Services\Notifications;

use App\Domain\Checklists\Models\ChecklistInstance;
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

    public function escalation(ChecklistInstance $instance): void
    {
        Log::warning('checklist.escalated', [
            'instance_id' => $instance->id,
        ]);
    }

    public function sentBack(ChecklistInstance $instance, ?string $note): void
    {
        Log::info('checklist.sent_back', [
            'instance_id' => $instance->id,
            'note' => $note,
        ]);
    }
}
