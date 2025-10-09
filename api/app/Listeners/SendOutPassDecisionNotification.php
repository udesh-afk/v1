<?php

namespace App\Listeners;

use App\Events\OutPassDecided;
use App\Services\Notify\PushNotifier;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;

class SendOutPassDecisionNotification implements ShouldQueue
{
    use InteractsWithQueue;

    public function __construct(
        private PushNotifier $pushNotifier
    ) {}

    public function handle(OutPassDecided $event): void
    {
        $outPass = $event->outPass;
        $student = $outPass->student;

        if (!$student || !$student->user) {
            return;
        }

        $status = $outPass->status->value;
        $title = $status === 'approved' ? 'Out-Pass Approved' : 'Out-Pass Denied';
        $message = $status === 'approved' 
            ? "Your out-pass request has been approved. Valid until: {$outPass->valid_until->format('M j, Y g:i A')}"
            : "Your out-pass request has been denied.";

        try {
            $this->pushNotifier->toUser(
                $student->user->id,
                $title,
                $message,
                [
                    'outpass_id' => $outPass->id,
                    'status' => $status,
                    'type' => 'outpass_decision',
                ]
            );

            Log::info('Out-pass decision notification sent', [
                'outpass_id' => $outPass->id,
                'student_id' => $student->id,
                'status' => $status,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to send out-pass decision notification', [
                'outpass_id' => $outPass->id,
                'student_id' => $student->id,
                'status' => $status,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
