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
}
