<?php

namespace App\Http\Controllers;

use App\Domain\Tickets\Models\Ticket;
use App\Http\Requests\TicketAssignRequest;
use App\Http\Requests\TicketStatusRequest;
use App\Http\Requests\TicketStoreRequest;
use App\Http\Resources\TicketResource;
use App\Services\AuditLogger;
use App\Services\Metrics\Metrics;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TicketController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Ticket::query()
            ->with(['hostel', 'reporterStudent.user', 'reporterUser', 'assigneeUser'])
            ->where('tenant_id', $request->user()->tenant_id);

        // Apply filters
        if ($request->filled('status')) {
            $statuses = is_array($request->status) ? $request->status : [$request->status];
            $query->byStatus($statuses);
        }

        if ($request->filled('category')) {
            $categories = is_array($request->category) ? $request->category : [$request->category];
            $query->byCategory($categories);
        }

        if ($request->filled('priority')) {
            $priorities = is_array($request->priority) ? $request->priority : [$request->priority];
            $query->byPriority($priorities);
        }

        if ($request->filled('hostel_id')) {
            $query->where('hostel_id', $request->hostel_id);
        }

        if ($request->filled('mine') && $request->boolean('mine')) {
            $query->mine($request->user());
        }

        if ($request->filled('q')) {
            $query->search($request->q);
        }

        // Apply scoping based on user role
        if ($request->user()->hasRole(['Warden', 'HKSupervisor', 'RMSupervisor', 'Guard', 'LaundryManager', 'SportsManager'])) {
            $userHostelIds = $request->user()->hostel_ids ?? [];
            if (! empty($userHostelIds)) {
                $query->inHostels($userHostelIds);
            }
        }

        $tickets = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json([
            'data' => TicketResource::collection($tickets->items()),
            'meta' => [
                'current_page' => $tickets->currentPage(),
                'last_page' => $tickets->lastPage(),
                'per_page' => $tickets->perPage(),
                'total' => $tickets->total(),
            ],
        ]);
    }

    public function store(TicketStoreRequest $request): JsonResponse
    {
        $user = $request->user();
        
        $ticket = Ticket::create([
            'tenant_id' => $user->tenant_id,
            'hostel_id' => $request->hostel_id,
            'category' => $request->category,
            'priority' => $request->priority ?? 'medium',
            'status' => 'open',
            'reporter_student_id' => $user->hasRole('Student') ? $user->student?->id : null,
            'reporter_user_id' => $user->hasRole('Student') ? null : $user->id,
            'title' => $request->title,
            'description' => $request->description,
            'photos' => $request->photos,
            'sla_due_at' => now()->addHours(4), // Configurable SLA
            'created_by_user_id' => $user->id,
        ]);

        // Log audit
        AuditLogger::logEvent('ticket.created', [
            'ticket_id' => $ticket->id,
            'category' => $ticket->category,
            'priority' => $ticket->priority,
            'hostel_id' => $ticket->hostel_id,
        ], $user);

        // Send metrics
        Metrics::count('TicketCreated', 1, [
            'tenant_id' => $ticket->tenant_id,
            'hostel_id' => $ticket->hostel_id,
            'category' => $ticket->category,
            'priority' => $ticket->priority,
        ]);

        return response()->json([
            'data' => new TicketResource($ticket->load(['hostel', 'reporterStudent.user', 'reporterUser'])),
            'message' => 'Ticket created successfully',
        ], 201);
    }

    public function show(Ticket $ticket): JsonResponse
    {
        $this->authorize('view', $ticket);

        $ticket->load(['hostel', 'reporterStudent.user', 'reporterUser', 'assigneeUser', 'comments.user']);

        return response()->json([
            'data' => new TicketResource($ticket),
        ]);
    }

    public function assign(TicketAssignRequest $request, Ticket $ticket): JsonResponse
    {
        $user = $request->user();
        
        $oldAssignee = $ticket->assignee_user_id;
        
        $ticket->update([
            'assignee_user_id' => $request->assignee_user_id,
            'updated_by_user_id' => $user->id,
        ]);

        // Log audit
        AuditLogger::logEvent('ticket.assigned', [
            'ticket_id' => $ticket->id,
            'old_assignee_id' => $oldAssignee,
            'new_assignee_id' => $request->assignee_user_id,
        ], $user);

        return response()->json([
            'data' => new TicketResource($ticket->fresh(['assigneeUser'])),
            'message' => 'Ticket assigned successfully',
        ]);
    }

    public function updateStatus(TicketStatusRequest $request, Ticket $ticket): JsonResponse
    {
        $user = $request->user();
        
        $oldStatus = $ticket->status;
        $newStatus = $request->status;
        
        $updateData = [
            'status' => $newStatus,
            'updated_by_user_id' => $user->id,
        ];

        // Set closed_at if closing
        if (in_array($newStatus, ['resolved', 'closed'])) {
            $updateData['closed_at'] = now();
        }

        $ticket->update($updateData);

        // Log audit
        AuditLogger::logEvent('ticket.status_changed', [
            'ticket_id' => $ticket->id,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
        ], $user);

        // Send metrics for resolved/closed tickets
        if (in_array($newStatus, ['resolved', 'closed'])) {
            Metrics::count('TicketResolved', 1, [
                'tenant_id' => $ticket->tenant_id,
                'hostel_id' => $ticket->hostel_id,
                'category' => $ticket->category,
                'priority' => $ticket->priority,
                'status' => $newStatus,
            ]);
        }

        return response()->json([
            'data' => new TicketResource($ticket->fresh()),
            'message' => 'Ticket status updated successfully',
        ]);
    }
}
