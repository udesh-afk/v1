<?php

namespace App\Http\Controllers\Api\V1\Student;

use App\Http\Controllers\Controller;
use App\Models\Domain\OutPass\OutPass;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class GatePassController extends Controller
{
    /**
     * Get student's own gate passes
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->student) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_a_student',
                'title' => 'Not a Student',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only students can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            $passes = OutPass::where('student_id', $user->student->id)
                ->with(['approver', 'rector'])
                ->latest('created_at')
                ->get()
                ->map(function ($pass) {
                    return [
                        'id' => (string) $pass->id,
                        'purpose' => $pass->purpose,
                        'out_date' => $pass->out_date,
                        'out_time' => $pass->out_time,
                        'expected_in_date' => $pass->expected_in_date,
                        'expected_in_time' => $pass->expected_in_time,
                        'actual_in_date' => $pass->actual_in_date,
                        'actual_in_time' => $pass->actual_in_time,
                        'status' => $pass->status,
                        'approved_by' => $pass->approver?->name,
                        'approved_at' => $pass->approved_at?->toIso8601String(),
                        'rector_approved_by' => $pass->rector?->name,
                        'rector_approved_at' => $pass->rector_approved_at?->toIso8601String(),
                        'rejection_reason' => $pass->rejection_reason,
                        'created_at' => $pass->created_at->toIso8601String(),
                        'updated_at' => $pass->updated_at->toIso8601String(),
                    ];
                });

            return response()->json([
                'data' => $passes,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch student gate passes', [
                'error' => $e->getMessage(),
                'student_id' => $user->student->id,
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve gate passes. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Create new gate pass request
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->student) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_a_student',
                'title' => 'Not a Student',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only students can create gate passes.',
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'purpose' => 'required|string|max:500',
            'out_date' => 'required|date',
            'out_time' => 'required|string',
            'expected_in_date' => 'required|date|after_or_equal:out_date',
            'expected_in_time' => 'required|string',
        ]);

        try {
            $pass = OutPass::create([
                'student_id' => $user->student->id,
                'purpose' => $validated['purpose'],
                'out_date' => $validated['out_date'],
                'out_time' => $validated['out_time'],
                'expected_in_date' => $validated['expected_in_date'],
                'expected_in_time' => $validated['expected_in_time'],
                'status' => 'pending',
            ]);

            Log::info('Student created gate pass request', [
                'gate_pass_id' => $pass->id,
                'student_id' => $user->student->id,
                'user_id' => $user->id,
            ]);

            return response()->json([
                'message' => 'Gate pass request created successfully',
                'data' => [
                    'id' => (string) $pass->id,
                    'purpose' => $pass->purpose,
                    'out_date' => $pass->out_date,
                    'out_time' => $pass->out_time,
                    'expected_in_date' => $pass->expected_in_date,
                    'expected_in_time' => $pass->expected_in_time,
                    'status' => $pass->status,
                    'created_at' => $pass->created_at->toIso8601String(),
                ],
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            Log::error('Failed to create gate pass', [
                'error' => $e->getMessage(),
                'student_id' => $user->student->id,
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/creation_failed',
                'title' => 'Creation Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to create gate pass. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get single gate pass details
     */
    public function show(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->student) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_a_student',
                'title' => 'Not a Student',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only students can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            $pass = OutPass::where('student_id', $user->student->id)
                ->where('id', $id)
                ->with(['approver', 'rector'])
                ->firstOrFail();

            return response()->json([
                'data' => [
                    'id' => (string) $pass->id,
                    'purpose' => $pass->purpose,
                    'out_date' => $pass->out_date,
                    'out_time' => $pass->out_time,
                    'expected_in_date' => $pass->expected_in_date,
                    'expected_in_time' => $pass->expected_in_time,
                    'actual_in_date' => $pass->actual_in_date,
                    'actual_in_time' => $pass->actual_in_time,
                    'status' => $pass->status,
                    'approved_by' => $pass->approver?->name,
                    'rector_approved_by' => $pass->rector?->name,
                    'rejection_reason' => $pass->rejection_reason,
                    'created_at' => $pass->created_at->toIso8601String(),
                ],
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_found',
                'title' => 'Not Found',
                'status' => Response::HTTP_NOT_FOUND,
                'detail' => 'Gate pass not found.',
            ], Response::HTTP_NOT_FOUND);
        }
    }
}

