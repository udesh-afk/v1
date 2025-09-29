<?php

namespace App\Jobs;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Services\Notifications\ChecklistNotifier;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;

class ChecklistEscalationJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function handle(ChecklistNotifier $notifier): void
    {
        $nowIst = Carbon::now('Asia/Kolkata');

        ChecklistInstance::query()
            ->where('status', ChecklistInstance::STATUS_PENDING)
            ->with('assignee')
            ->each(function (ChecklistInstance $instance) use ($notifier, $nowIst): void {
                $dueAt = Carbon::parse($instance->date, 'Asia/Kolkata')->setTime(21, 0);

                if ($dueAt->diffInMinutes($nowIst, false) >= 60) {
                    $notifier->escalation($instance, $instance->assignee);
                }
            });
    }
}

