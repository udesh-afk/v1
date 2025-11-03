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
        if (!$user->hasRole('Rector') && $user->kind !== 'rector') {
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
        if (!$user->hasRole('Rector') && $user->kind !== 'rector') {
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
        if ($user->kind !== 'Rector' && $user->role !== 'rector') {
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

    public function incidents(Request $request)
    {
        return response()->json(['ok' => true, 'items' => []]);
    }

    public function hostelsHealth(Request $request)
    {
        return response()->json(['ok' => true, 'hostels' => []]);
    }

    public function analytics(Request $request)
    {
        return response()->json(['ok' => true, 'metrics' => []]);
    }
}

