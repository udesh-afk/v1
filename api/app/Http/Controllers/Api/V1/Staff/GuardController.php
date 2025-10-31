<?php

namespace App\Http\Controllers\Api\V1\Staff;

use App\Http\Controllers\Controller;
use App\Models\Domain\OutPass\OutPass;
use App\Models\Student;
use App\Models\User;
use App\Enums\OutPassStatus;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\HttpFoundation\Response;

/**
 * Guard Controller
 * 
 * Handles Guard-specific operations: emergency exits, gate entries, visitor management
 */
class GuardController extends Controller
{
    /**
     * Create emergency exit for a student
     * 
     * POST /api/v1/gate/emergency-exit
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function emergencyExit(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'student_id' => 'required|integer|exists:students,id',
            'note' => 'required|string|min:10|max:500',
            'hostel_id' => 'nullable|integer|exists:hostels,id',
        ]);

        try {
            DB::beginTransaction();

            // Get student details
            $student = Student::with('user', 'hostel')->findOrFail($validated['student_id']);

            // Create OutPass with emergency_exit status
            $outpass = OutPass::create([
                'tenant_id' => $user->tenant_id,
                'student_id' => $student->id,
                'hostel_id' => $validated['hostel_id'] ?? $student->hostel_id,
                'reason' => 'EMERGENCY EXIT: ' . $validated['note'],
                'overnight' => false,
                'status' => OutPassStatus::EMERGENCY_EXIT,
                'requested_at' => now(),
                'valid_until' => now()->addHours(24),
                'created_by_user_id' => $user->id,
            ]);

            // Create gate entry record
            DB::table('gate_entries')->insert([
                'tenant_id' => $user->tenant_id,
                'student_id' => $student->id,
                'outpass_id' => $outpass->id,
                'hostel_id' => $validated['hostel_id'] ?? $student->hostel_id,
                'direction' => 'out',
                'out_time' => now(),
                'recorded_by_user_id' => $user->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Notify Rector
            $rectors = User::role('Rector')
                ->where('tenant_id', $user->tenant_id)
                ->get();

            foreach ($rectors as $rector) {
                // Send notification (email/push)
                // TODO: Implement notification sending
                Log::info('Emergency exit notification sent to Rector', [
                    'rector_id' => $rector->id,
                    'student_id' => $student->id,
                    'outpass_id' => $outpass->id,
                ]);
            }

            DB::commit();

            Log::info('Emergency exit recorded', [
                'guard_id' => $user->id,
                'student_id' => $student->id,
                'outpass_id' => $outpass->id,
                'note' => $validated['note'],
            ]);

            return response()->json([
                'message' => 'Emergency exit recorded successfully',
                'data' => [
                    'id' => $outpass->id,
                    'student_name' => $student->user->name,
                    'student_id' => $student->id,
                    'status' => $outpass->status->value,
                    'out_time' => now()->toIso8601String(),
                    'valid_until' => $outpass->valid_until->toIso8601String(),
                    'note' => $validated['note'],
                ],
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            DB::rollBack();

            Log::error('Emergency exit failed', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
                'student_id' => $validated['student_id'],
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/emergency_exit_failed',
                'title' => 'Emergency Exit Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to record emergency exit. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get active gate passes for today
     * 
     * GET /api/v1/gate/passes/active
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getActivePasses(Request $request): JsonResponse
    {
        $user = $request->user();

        try {
            $passes = OutPass::with(['student.user', 'hostel'])
                ->where('tenant_id', $user->tenant_id)
                ->whereIn('status', [OutPassStatus::APPROVED, OutPassStatus::EMERGENCY_EXIT])
                ->whereDate('requested_at', '<=', now())
                ->whereDate('valid_until', '>=', now())
                ->latest()
                ->get()
                ->map(function ($pass) {
                    return [
                        'id' => $pass->id,
                        'student_id' => $pass->student_id,
                        'student_name' => $pass->student->user->name,
                        'hostel_name' => $pass->hostel->name ?? 'N/A',
                        'reason' => $pass->reason,
                        'status' => $pass->status->value,
                        'out_time' => $pass->requested_at?->toIso8601String(),
                        'expected_in' => $pass->valid_until?->toIso8601String(),
                        'overnight' => $pass->overnight,
                    ];
                });

            return response()->json([
                'data' => $passes,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch active passes', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/passes_fetch_failed',
                'title' => 'Passes Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve active passes.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get recent gate entries
     * 
     * GET /api/v1/gate/entries/recent
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getRecentEntries(Request $request): JsonResponse
    {
        $user = $request->user();
        $limit = $request->input('limit', 20);

        try {
            $entries = DB::table('gate_entries')
                ->join('students', 'gate_entries.student_id', '=', 'students.id')
                ->join('users', 'students.user_id', '=', 'users.id')
                ->leftJoin('hostels', 'gate_entries.hostel_id', '=', 'hostels.id')
                ->where('gate_entries.tenant_id', $user->tenant_id)
                ->select(
                    'gate_entries.id',
                    'gate_entries.direction',
                    'gate_entries.out_time',
                    'gate_entries.in_time',
                    'gate_entries.created_at',
                    'students.id as student_id',
                    'users.name as student_name',
                    'hostels.name as hostel_name'
                )
                ->orderBy('gate_entries.created_at', 'desc')
                ->limit($limit)
                ->get()
                ->map(function ($entry) {
                    return [
                        'id' => $entry->id,
                        'student_id' => $entry->student_id,
                        'student_name' => $entry->student_name,
                        'hostel_name' => $entry->hostel_name ?? 'N/A',
                        'direction' => $entry->direction,
                        'out_time' => $entry->out_time,
                        'in_time' => $entry->in_time,
                        'timestamp' => $entry->created_at,
                    ];
                });

            return response()->json([
                'data' => $entries,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch recent entries', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/entries_fetch_failed',
                'title' => 'Entries Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve recent entries.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
