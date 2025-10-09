<?php

namespace App\Listeners;

use App\Events\TicketCommentCreated;
use App\Services\Notify\PushNotifier;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;

class SendTicketCommentNotification implements ShouldQueue
{
    use InteractsWithQueue;

    public function __construct(
        private PushNotifier $pushNotifier
    ) {}

    public function handle(TicketCommentCreated $event): void
    {
        $comment = $event->comment;
        $ticket = $comment->ticket;

        // Get participants (reporter + assignee, excluding comment author)
        $participants = collect([
            $ticket->createdBy,
            $ticket->assignee,
        ])->filter()
         ->reject(fn($user) => $user->id === $comment->user_id)
         ->unique('id');

        foreach ($participants as $participant) {
            try {
                $this->pushNotifier->toUser(
                    $participant->id,
                    'New Comment on Ticket',
                    "Ticket #{$ticket->id}: New comment from {$comment->user->name}",
                    [
                        'ticket_id' => $ticket->id,
                        'comment_id' => $comment->id,
                        'type' => 'ticket_comment',
                    ]
                );

                Log::info('Ticket comment notification sent', [
                    'ticket_id' => $ticket->id,
                    'comment_id' => $comment->id,
                    'recipient_id' => $participant->id,
                ]);
            } catch (\Exception $e) {
                Log::error('Failed to send ticket comment notification', [
                    'ticket_id' => $ticket->id,
                    'comment_id' => $comment->id,
                    'recipient_id' => $participant->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }
}
