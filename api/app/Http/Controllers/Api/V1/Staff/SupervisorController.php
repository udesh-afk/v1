<?php

namespace App\Http\Controllers\Api\V1\Staff;

use App\Http\Controllers\Controller;
use App\Domain\Tickets\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class SupervisorController extends Controller
{
    /**
     * Get supervisor dashboard (works for HK and RM supervisors)
     */
    public function dashboard(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasAnyRole(['HK Supervisor', 'RM Supervisor'])) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only supervisors can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            // Determine supervisor type based on role
            $isHKSupervisor = $user->hasRole('HK Supervisor');
            $isRMSupervisor = $user->hasRole('RM Supervisor');
            
            // Get relevant ticket categories
            $categories = [];
            if ($isHKSupervisor) {
                $categories = ['housekeeping', 'cleaning', 'maintenance'];
            } elseif ($isRMSupervisor) {
                $categories = ['room_maintenance', 'electrical', 'plumbing', 'furniture'];
            }
            
            // Get assigned tickets
            $assignedTickets = Ticket::where('assignee_user_id', $user->id)
                ->where('status', '!=', 'closed')
                ->count();
            
            $pendingTickets = Ticket::where('assignee_user_id', $user->id)
                ->where('status', 'open')
                ->count();
            
            $inProgressTickets = Ticket::where('assignee_user_id', $user->id)
                ->where('status', 'in_progress')
                ->count();
            
            // Get hostel-specific stats if assigned
            // Note: Role check is already done above, so we just get assigned hostels
            $hostelIds = $user->staffHostels()
                ->pluck('hostels.id')
                ->toArray();
            
            $hostelTickets = !empty($hostelIds) 
                ? Ticket::whereIn('hostel_id', $hostelIds)
                    ->whereIn('category', $categories)
                    ->where('status', '!=', 'closed')
                    ->count()
                : 0;

            $stats = [
                'assigned_tickets' => $assignedTickets,
                'pending_tickets' => $pendingTickets,
                'in_progress_tickets' => $inProgressTickets,
                'hostel_tickets' => $hostelTickets,
                'supervisor_type' => $isHKSupervisor ? 'HK' : 'RM',
            ];

            return response()->json([
                'data' => $stats,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch supervisor dashboard', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve dashboard data. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get tickets assigned to supervisor
     */
    public function tickets(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasAnyRole(['HK Supervisor', 'RM Supervisor'])) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only supervisors can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            $query = Ticket::where('assignee_user_id', $user->id)
                ->with(['hostel', 'reporterStudent.user', 'reporterUser']);
            
            // Filter by status if provided
            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }
            
            $limit = $request->integer('limit', 50);
            
            $tickets = $query->latest()
                ->limit($limit)
                ->get()
                ->map(function ($ticket) {
                    return [
                        'id' => (string) $ticket->id,
                        'title' => $ticket->title,
                        'description' => $ticket->description,
                        'category' => $ticket->category,
                        'priority' => $ticket->priority,
                        'status' => $ticket->status,
                        'hostel_name' => $ticket->hostel?->name,
                        'reporter_name' => $ticket->reporterStudent?->user?->name ?? $ticket->reporterUser?->name,
                        'created_at' => $ticket->created_at->toIso8601String(),
                        'sla_due_at' => $ticket->sla_due_at?->toIso8601String(),
                    ];
                });

            return response()->json([
                'data' => $tickets,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch supervisor tickets', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve tickets. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}

