<?php

namespace App\Services\Tickets;

use App\Domain\Tickets\Models\Ticket;
use Illuminate\Support\Facades\Log;

class TicketNotifier
{
    public function onCreated(Ticket $ticket): void
    {
        if (!config('notifiers.tickets.enabled', true)) {
            return;
        }

        Log::info('Ticket created notification', [
            'ticket_id' => $ticket->id,
            'tenant_id' => $ticket->tenant_id,
            'hostel_id' => $ticket->hostel_id,
            'category' => $ticket->category,
            'priority' => $ticket->priority,
            'reporter_user_id' => $ticket->reporter_user_id,
            'reporter_student_id' => $ticket->reporter_student_id,
            'title' => $ticket->title,
            'sla_due_at' => $ticket->sla_due_at?->toIso8601String(),
        ]);
    }

    public function onAssigned(Ticket $ticket, ?int $oldAssigneeId = null): void
    {
        if (!config('notifiers.tickets.enabled', true)) {
            return;
        }

        Log::info('Ticket assigned notification', [
            'ticket_id' => $ticket->id,
            'tenant_id' => $ticket->tenant_id,
            'hostel_id' => $ticket->hostel_id,
            'old_assignee_id' => $oldAssigneeId,
            'new_assignee_id' => $ticket->assignee_user_id,
            'category' => $ticket->category,
            'priority' => $ticket->priority,
            'title' => $ticket->title,
        ]);
    }

    public function onResolved(Ticket $ticket, string $oldStatus): void
    {
        if (!config('notifiers.tickets.enabled', true)) {
            return;
        }

        Log::info('Ticket resolved notification', [
            'ticket_id' => $ticket->id,
            'tenant_id' => $ticket->tenant_id,
            'hostel_id' => $ticket->hostel_id,
            'old_status' => $oldStatus,
            'new_status' => $ticket->status,
            'category' => $ticket->category,
            'priority' => $ticket->priority,
            'title' => $ticket->title,
            'resolved_at' => $ticket->closed_at?->toIso8601String(),
        ]);
    }

    public function onClosed(Ticket $ticket, string $oldStatus): void
    {
        if (!config('notifiers.tickets.enabled', true)) {
            return;
        }

        Log::info('Ticket closed notification', [
            'ticket_id' => $ticket->id,
            'tenant_id' => $ticket->tenant_id,
            'hostel_id' => $ticket->hostel_id,
            'old_status' => $oldStatus,
            'new_status' => $ticket->status,
            'category' => $ticket->category,
            'priority' => $ticket->priority,
            'title' => $ticket->title,
            'closed_at' => $ticket->closed_at?->toIso8601String(),
        ]);
    }
}







