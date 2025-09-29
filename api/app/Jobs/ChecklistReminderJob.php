<?php

namespace App\Jobs;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Models\Hostel;
use App\Services\Notifications\ChecklistNotifier;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;

class ChecklistReminderJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function handle(ChecklistNotifier $notifier): void
    {
        $nowIst = Carbon::now('Asia/Kolkata');

        ChecklistInstance::query()
            ->where('status', ChecklistInstance::STATUS_PENDING)
            ->with('assignee')
            ->get()
            ->each(function (ChecklistInstance $instance) use ($nowIst, $notifier): void {
                $dueAt = $this->determineDueAt($instance);

                if (! $dueAt) {
                    return;
                }

                $diff = $dueAt->diffInMinutes($nowIst, false);

                if ($diff === -60) {
                    $notifier->reminder($instance, 'T-60');
                }

                if ($diff === -15) {
                    $notifier->reminder($instance, 'T-15');
                }
            });
    }

    private function determineDueAt(ChecklistInstance $instance): ?Carbon
    {
        // For this slice, use 21:00 IST as default due time.
        return Carbon::now('Asia/Kolkata')->setTime(21, 0)->startOfMinute();
    }
}

