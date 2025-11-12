<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\OutPassStatus;
use App\Http\Controllers\Controller;
use App\Models\Domain\OutPass\OutPass;
use App\Services\StepUpOtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\Response;

class RectorDashboardController extends Controller
{
    public function __construct(
        private readonly StepUpOtpService $stepUpOtpService
    ) {}

    public function dashboard(Request $request): JsonResponse
    {
        $user = Auth::user();
        
        // Verify Rector role
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access this dashboard.',
            ], Response::HTTP_FORBIDDEN);
        }
        
        // Pending approvals (recent - last 7 days)
        $pendingApprovals = OutPass::where('status', OutPassStatus::PENDING)
            ->where('created_at', '>=', now()->subDays(7))
            ->count();
        
        // Approvals last 7 days
        $approvalsLast7d = OutPass::where('status', OutPassStatus::APPROVED)
            ->where('decided_at', '>=', now()->subDays(7))
            ->count();
        
        // Late returns
        $lateReturns = OutPass::where('status', OutPassStatus::APPROVED)
            ->where('expected_in_date', '<', now())
            ->whereNull('actual_in_date')
            ->count();
        
        // Recent incidents (last 7 days)
        $incidentsLast7d = \App\Models\Incident::where('opened_at', '>=', now()->subDays(7))->count();
        
        return response()->json([
            'data' => [
                'pending_approvals' => $pendingApprovals,
                'approvals_last_7d' => $approvalsLast7d,
                'late_returns' => $lateReturns,
                'incidents_last_7d' => $incidentsLast7d,
                'updated_at' => now()->toIso8601String(),
            ],
        ]);
    }

    public function approvals(Request $request): JsonResponse
    {
        $user = Auth::user();
        
        // Verify Rector role
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access approvals.',
            ], Response::HTTP_FORBIDDEN);
        }
        
        // Build query for pending out-passes
        $query = OutPass::with(['student.user', 'hostel'])
            ->where('status', OutPassStatus::PENDING)
            ->orderBy('created_at', 'desc');
        
        // Filters
        if ($request->has('hostel_id')) {
            $query->where('hostel_id', $request->hostel_id);
        }
        
        if ($request->has('emergency')) {
            // Note: OutPass doesn't have is_emergency, check if overnight or reason matches
            // For now, filter by overnight status
            if ($request->boolean('emergency')) {
                $query->where('overnight', true);
            }
        }
        
        if ($request->has('from_date')) {
            $query->where('created_at', '>=', $request->date('from_date'));
        }
        
        if ($request->has('to_date')) {
            $query->where('created_at', '<=', $request->date('to_date'));
        }
        
        $perPage = min($request->get('per_page', 20), 100); // Max 100 per page
        $outPasses = $query->paginate($perPage);
        
        return response()->json([
            'data' => $outPasses->items(),
            'meta' => [
                'current_page' => $outPasses->currentPage(),
                'total' => $outPasses->total(),
                'per_page' => $outPasses->perPage(),
                'last_page' => $outPasses->lastPage(),
            ],
        ]);
    }

    /**
     * Bulk approve multiple out-passes
     * 
     * Requires step-up OTP verification via X-Step-Up-Token header
     * Uses database transactions to ensure atomicity
     */
    public function bulkApprove(Request $request): JsonResponse
    {
        $user = Auth::user();

        // Verify user is Rector
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can perform bulk approvals.',
            ], Response::HTTP_FORBIDDEN);
        }

        // Validate step-up OTP
        $stepUpToken = $request->header('X-Step-Up-Token');
        if (!$stepUpToken || !$this->stepUpOtpService->isRecentlyVerified($user, StepUpOtpService::PURPOSE_RECTOR_APPROVAL)) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/step_up_required',
                'title' => 'Step-Up Authentication Required',
                'status' => 428,
                'detail' => 'Bulk approval requires step-up authentication. Please verify OTP.',
                'step_up_required' => true,
                'action' => StepUpOtpService::PURPOSE_RECTOR_APPROVAL,
            ], 428);
        }

        // Validate request
        $validator = Validator::make($request->all(), [
            'outpass_ids' => [
                'required',
                'array',
                'min:1',
                'max:50', // Limit batch size
            ],
            'outpass_ids.*' => [
                'required',
                'integer',
                'exists:out_passes,id',
            ],
            'note' => [
                'sometimes',
                'string',
                'max:500',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/validation_failed',
                'title' => 'Validation Failed',
                'status' => Response::HTTP_UNPROCESSABLE_ENTITY,
                'detail' => 'Invalid out-pass IDs provided.',
                'errors' => $validator->errors(),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $outpassIds = $request->input('outpass_ids');
        $note = $request->input('note', 'Bulk approved by Rector');

        $results = [
            'approved' => 0,
            'failed' => 0,
            'errors' => [],
        ];

        // Process in transaction
        DB::beginTransaction();

        try {
            // Load all out-passes (we're in tenant context, no tenant_id needed)
            $outPasses = OutPass::whereIn('id', $outpassIds)
                ->where('status', OutPassStatus::PENDING)
                ->lockForUpdate() // Lock rows for update to prevent race conditions
                ->get();

            $validIds = $outPasses->pluck('id')->toArray();
            $invalidIds = array_diff($outpassIds, $validIds);

            // Track invalid IDs
            foreach ($invalidIds as $invalidId) {
                $results['failed']++;
                $results['errors'][] = "Out-pass #{$invalidId} not found or not pending";
            }

            foreach ($outPasses as $outPass) {
                try {
                    // Check if expired (24-hour rule)
                    if ($outPass->status !== OutPassStatus::PENDING) {
                        $results['failed']++;
                        $results['errors'][] = "Out-pass #{$outPass->id} is not pending (current status: {$outPass->status->value})";
                        continue;
                    }

                    $expiryTime = $outPass->requested_at->copy()->addHours(24);
                    if (now()->isAfter($expiryTime)) {
                        // Auto-expire
                        $previousStatus = $outPass->status;
                        $outPass->forceFill([
                            'status' => OutPassStatus::EXPIRED,
                            'decided_at' => now(),
                            'note' => 'Automatically expired after 24 hours',
                            'decision_by' => null,
                        ])->save();

                        $outPass->recordHistory(
                            $previousStatus,
                            OutPassStatus::EXPIRED,
                            'Automatically expired',
                            label: 'Expired',
                            description: 'Out-pass expired after 24 hours'
                        );

                        $results['failed']++;
                        $results['errors'][] = "Out-pass #{$outPass->id} has expired";
                        continue;
                    }

                    // Approve the out-pass
                    $previousStatus = $outPass->status;
                    $outPass->forceFill([
                        'status' => OutPassStatus::APPROVED,
                        'decided_at' => now(),
                        'note' => $note,
                        'decision_by' => $user->id,
                    ])->save();

                    $outPass->recordHistory(
                        $previousStatus,
                        OutPassStatus::APPROVED,
                        $note,
                        actorId: $user->id,
                        label: 'Bulk Approved',
                        description: "Bulk approved by {$user->name}"
                    );

                    $results['approved']++;
                } catch (\Exception $e) {
                    Log::error('Failed to approve out-pass in bulk operation', [
                        'outpass_id' => $outPass->id,
                        'user_id' => $user->id,
                        'error' => $e->getMessage(),
                    ]);

                    $results['failed']++;
                    $results['errors'][] = "Out-pass #{$outPass->id}: {$e->getMessage()}";
                }
            }

            DB::commit();

            Log::info('Bulk approval completed', [
                'user_id' => $user->id,
                'total_requested' => count($outpassIds),
                'approved' => $results['approved'],
                'failed' => $results['failed'],
            ]);

            // Return success even if some failed (partial success)
            return response()->json([
                'message' => $results['failed'] === 0 
                    ? "Successfully approved {$results['approved']} out-pass(es)"
                    : "Approved {$results['approved']} out-pass(es), {$results['failed']} failed",
                'data' => $results,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            DB::rollBack();

            Log::error('Bulk approval transaction failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/internal_server_error',
                'title' => 'Bulk Approval Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'An error occurred while processing bulk approval. No out-passes were approved.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function incidents(Request $request): JsonResponse
    {
        $user = Auth::user();
        
        // Verify authentication
        if (!$user) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Unauthorized',
                'status' => Response::HTTP_UNAUTHORIZED,
                'detail' => 'Authentication required.',
            ], Response::HTTP_UNAUTHORIZED);
        }
        
        // Verify Rector role
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access incidents.',
            ], Response::HTTP_FORBIDDEN);
        }

        $days = min($request->get('days', 7), 30); // Max 30 days
        $hostelId = $request->get('hostel_id');

        try {
            $query = \App\Models\Incident::with(['hostel'])
                ->where('opened_at', '>=', now()->subDays($days))
                ->orderBy('opened_at', 'desc');

            if ($hostelId) {
                $query->where('hostel_id', $hostelId);
            }

            $perPage = min($request->get('per_page', 20), 100);
            $incidents = $query->paginate($perPage);

            return response()->json([
                'data' => $incidents->items(),
                'meta' => [
                    'current_page' => $incidents->currentPage(),
                    'total' => $incidents->total(),
                    'per_page' => $incidents->perPage(),
                    'last_page' => $incidents->lastPage(),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Rector incidents endpoint error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            
            return response()->json([
                'type' => 'https://map-hms.dev/errors/internal_server_error',
                'title' => 'Internal Server Error',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'An error occurred while fetching incidents.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function hostelsHealth(Request $request): JsonResponse
    {
        $user = Auth::user();
        
        // Verify authentication
        if (!$user) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Unauthorized',
                'status' => Response::HTTP_UNAUTHORIZED,
                'detail' => 'Authentication required.',
            ], Response::HTTP_UNAUTHORIZED);
        }
        
        // Verify Rector role
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access hostel health.',
            ], Response::HTTP_FORBIDDEN);
        }

        $hostels = \App\Models\Hostel::with('campus')->get();
        $healthData = [];

        foreach ($hostels as $hostel) {
            // Attendance compliance (last 7 days)
            $attendanceCompliance = 0;
            try {
                $attendanceSessions = \App\Domain\Attendance\Models\AttendanceSession::where('hostel_id', $hostel->id)
                    ->where('scheduled_at', '>=', now()->subDays(7))
                    ->get();
                
                $totalSessions = $attendanceSessions->count();
                $closedSessions = $attendanceSessions->where('status', 'closed')->count();
                $attendanceCompliance = $totalSessions > 0 
                    ? round(($closedSessions / $totalSessions) * 100, 1) 
                    : 0;
            } catch (\Exception $e) {
                Log::debug('Attendance module not available for hostel health', ['error' => $e->getMessage()]);
            }

            // Open incidents
            $openIncidents = \App\Models\Incident::where('hostel_id', $hostel->id)
                ->where('status', 'Open')
                ->count();

            // Open tickets
            $openTickets = \App\Models\Ticket::where('hostel_id', $hostel->id)
                ->whereIn('status', ['Open', 'InProgress'])
                ->count();

            // Checklist compliance (today)
            $checklistsToday = 0;
            $checklistsCompletedToday = 0;
            $checklistCompliance = 0;
            try {
                if (class_exists(\App\Domain\Checklists\Models\ChecklistInstance::class)) {
                    $checklistsToday = \App\Domain\Checklists\Models\ChecklistInstance::where('hostel_id', $hostel->id)
                        ->whereDate('created_at', today())
                        ->count();
                    $checklistsCompletedToday = \App\Domain\Checklists\Models\ChecklistInstance::where('hostel_id', $hostel->id)
                        ->whereDate('created_at', today())
                        ->where('status', 'completed')
                        ->count();
                    $checklistCompliance = $checklistsToday > 0 
                        ? round(($checklistsCompletedToday / $checklistsToday) * 100, 1) 
                        : 0;
                }
            } catch (\Exception $e) {
                // Checklists module may not be available
                Log::debug('Checklists module not available', ['error' => $e->getMessage()]);
            }

            // Late returns (today)
            $lateReturns = OutPass::where('hostel_id', $hostel->id)
                ->where('status', OutPassStatus::APPROVED)
                ->where('expected_in_date', '<', now())
                ->whereNull('actual_in_date')
                ->count();

            // Overall health score (0-100)
            $healthScore = 100;
            if ($attendanceCompliance < 80) $healthScore -= 20;
            if ($openIncidents > 5) $healthScore -= 15;
            if ($openTickets > 10) $healthScore -= 15;
            if ($checklistCompliance < 80) $healthScore -= 10;
            if ($lateReturns > 5) $healthScore -= 10;
            $healthScore = max(0, $healthScore);

            $healthData[] = [
                'hostel_id' => $hostel->id,
                'hostel_name' => $hostel->name,
                'campus_name' => $hostel->campus->name ?? null,
                'health_score' => $healthScore,
                'attendance_compliance' => $attendanceCompliance,
                'open_incidents' => $openIncidents,
                'open_tickets' => $openTickets,
                'checklist_compliance' => $checklistCompliance,
                'late_returns' => $lateReturns,
                'status' => $healthScore >= 80 ? 'healthy' : ($healthScore >= 60 ? 'warning' : 'critical'),
            ];
        }

        // Sort by health score (lowest first)
        usort($healthData, fn($a, $b) => $a['health_score'] <=> $b['health_score']);

        return response()->json([
            'data' => $healthData,
            'summary' => [
                'total_hostels' => count($healthData),
                'healthy' => count(array_filter($healthData, fn($h) => $h['status'] === 'healthy')),
                'warning' => count(array_filter($healthData, fn($h) => $h['status'] === 'warning')),
                'critical' => count(array_filter($healthData, fn($h) => $h['status'] === 'critical')),
            ],
        ]);
    }

    public function analytics(Request $request): JsonResponse
    {
        $user = Auth::user();
        
        // Verify authentication
        if (!$user) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Unauthorized',
                'status' => Response::HTTP_UNAUTHORIZED,
                'detail' => 'Authentication required.',
            ], Response::HTTP_UNAUTHORIZED);
        }
        
        // Verify Rector role
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access analytics.',
            ], Response::HTTP_FORBIDDEN);
        }

        $days = min($request->get('days', 7), 30); // Max 30 days
        $startDate = now()->subDays($days);

        // Out-pass analytics
        $outPassStats = OutPass::where('created_at', '>=', $startDate)
            ->selectRaw('
                COUNT(*) as total,
                COUNT(CASE WHEN status = ? THEN 1 END) as approved,
                COUNT(CASE WHEN status = ? THEN 1 END) as declined,
                COUNT(CASE WHEN status = ? THEN 1 END) as expired,
                AVG(EXTRACT(EPOCH FROM (decided_at - created_at))/3600) as avg_approval_time_hours
            ', [OutPassStatus::APPROVED->value, OutPassStatus::DECLINED->value, OutPassStatus::EXPIRED->value])
            ->first();

        // Attendance analytics
        $attendanceStats = null;
        try {
            $attendanceStats = \App\Domain\Attendance\Models\AttendanceSession::where('scheduled_at', '>=', $startDate)
                ->selectRaw('
                    COUNT(*) as total_sessions,
                    COUNT(CASE WHEN status IN (?, ?) THEN 1 END) as closed_sessions,
                    AVG(EXTRACT(EPOCH FROM (completed_at - scheduled_at))/3600) as avg_closure_time_hours
                ', ['closed', 'completed'])
                ->first();
        } catch (\Exception $e) {
            Log::debug('Attendance module not available', ['error' => $e->getMessage()]);
        }

        // Ticket analytics
        $ticketStats = \App\Models\Ticket::where('created_at', '>=', $startDate)
            ->selectRaw('
                COUNT(*) as total,
                COUNT(CASE WHEN status = ? THEN 1 END) as open,
                COUNT(CASE WHEN status = ? THEN 1 END) as resolved,
                AVG(EXTRACT(EPOCH FROM (resolved_at - created_at))/86400) as avg_resolution_days
            ', ['Open', 'Resolved'])
            ->first();

        // Incident analytics
        $incidentStats = \App\Models\Incident::where('opened_at', '>=', $startDate)
            ->selectRaw('
                COUNT(*) as total,
                COUNT(CASE WHEN status = ? THEN 1 END) as open,
                COUNT(CASE WHEN status = ? THEN 1 END) as closed
            ', ['Open', 'Closed'])
            ->first();

        return response()->json([
            'data' => [
                'period' => [
                    'start' => $startDate->toIso8601String(),
                    'end' => now()->toIso8601String(),
                    'days' => $days,
                ],
                'outpasses' => [
                    'total' => (int) ($outPassStats->total ?? 0),
                    'approved' => (int) ($outPassStats->approved ?? 0),
                    'declined' => (int) ($outPassStats->declined ?? 0),
                    'expired' => (int) ($outPassStats->expired ?? 0),
                    'avg_approval_time_hours' => round((float) ($outPassStats->avg_approval_time_hours ?? 0), 2),
                ],
                'attendance' => [
                    'total_sessions' => (int) ($attendanceStats->total_sessions ?? 0),
                    'closed_sessions' => (int) ($attendanceStats->closed_sessions ?? 0),
                    'compliance_percent' => ($attendanceStats && $attendanceStats->total_sessions > 0) 
                        ? round(($attendanceStats->closed_sessions / $attendanceStats->total_sessions) * 100, 1) 
                        : 0,
                    'avg_closure_time_hours' => round((float) ($attendanceStats->avg_closure_time_hours ?? 0), 2),
                ],
                'tickets' => [
                    'total' => (int) ($ticketStats->total ?? 0),
                    'open' => (int) ($ticketStats->open ?? 0),
                    'resolved' => (int) ($ticketStats->resolved ?? 0),
                    'avg_resolution_days' => round((float) ($ticketStats->avg_resolution_days ?? 0), 2),
                ],
                'incidents' => [
                    'total' => (int) ($incidentStats->total ?? 0),
                    'open' => (int) ($incidentStats->open ?? 0),
                    'closed' => (int) ($incidentStats->closed ?? 0),
                ],
            ],
        ]);
    }
}

