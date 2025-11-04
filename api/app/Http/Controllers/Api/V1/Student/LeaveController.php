<?php

namespace App\Http\Controllers\Api\V1\Student;

use App\Domain\Leaves\Models\Leave;
use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class LeaveController extends Controller
{
    /**
     * Get student's own leaves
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
            $leaves = Leave::where('student_id', $user->student->id)
                ->latest('submitted_at')
                ->get()
                ->map(function ($leave) {
                    return [
                        'id' => (string) $leave->id,
                        'unique_id' => $leave->unique_id,
                        'title' => $leave->title,
                        'description' => $leave->description,
                        'reason_for_leave' => $leave->reason_for_leave,
                        'from_date' => $leave->from_date->format('Y-m-d'),
                        'to_date' => $leave->to_date->format('Y-m-d'),
                        'status' => $leave->status,
                        'rejection_reason' => $leave->rejection_reason,
                        'submitted_date' => $leave->submitted_at->format('Y-m-d H:i:s'),
                        'created_at' => $leave->created_at->toIso8601String(),
                    ];
                });

            return response()->json([
                'data' => $leaves,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch student leaves', [
                'error' => $e->getMessage(),
                'student_id' => $user->student->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve leaves. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Create new leave request
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->student) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_a_student',
                'title' => 'Not a Student',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only students can create leaves.',
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'reason_for_leave' => 'required|string|max:500',
            'from_date' => 'required|date',
            'to_date' => 'required|date|after_or_equal:from_date',
            'emergency_contact' => 'nullable|string|max:20',
            'idempotency_key' => 'nullable|string|max:255',
        ]);

        try {
            // Generate unique ID if not provided
            $idempotencyKey = $validated['idempotency_key'] ?? Str::uuid()->toString();
            
            // Check for duplicate using idempotency key
            $existingLeave = Leave::where('idempotency_key', $idempotencyKey)->first();
            if ($existingLeave) {
                return response()->json([
                    'data' => [
                        'id' => (string) $existingLeave->id,
                        'unique_id' => $existingLeave->unique_id,
                        'message' => 'Leave request already created',
                    ],
                ], Response::HTTP_OK);
            }

            $leave = Leave::create([
                'student_id' => $user->student->id,
                'hostel_id' => $user->student->hostel_id ?? null,
                'title' => $validated['title'],
                'description' => $validated['reason_for_leave'], // Using reason as description
                'reason_for_leave' => $validated['reason_for_leave'],
                'from_date' => $validated['from_date'],
                'to_date' => $validated['to_date'],
                'emergency_contact' => $validated['emergency_contact'] ?? null,
                'status' => 'pending',
                'submitted_at' => now(),
                'idempotency_key' => $idempotencyKey,
            ]);

            return response()->json([
                'message' => 'Leave request created successfully',
                'data' => [
                    'id' => (string) $leave->id,
                    'unique_id' => $leave->unique_id,
                ],
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            Log::error('Failed to create leave request', [
                'error' => $e->getMessage(),
                'student_id' => $user->student->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/create_failed',
                'title' => 'Create Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to create leave request. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get specific leave details
     */
    public function show(Request $request, $id): JsonResponse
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
            $leave = Leave::where('id', $id)
                ->where('student_id', $user->student->id)
                ->firstOrFail();

            return response()->json([
                'data' => [
                    'id' => (string) $leave->id,
                    'unique_id' => $leave->unique_id,
                    'title' => $leave->title,
                    'description' => $leave->description,
                    'reason_for_leave' => $leave->reason_for_leave,
                    'from_date' => $leave->from_date->format('Y-m-d'),
                    'to_date' => $leave->to_date->format('Y-m-d'),
                    'emergency_contact' => $leave->emergency_contact,
                    'status' => $leave->status,
                    'rejection_reason' => $leave->rejection_reason,
                    'submitted_date' => $leave->submitted_at->format('Y-m-d H:i:s'),
                    'created_at' => $leave->created_at->toIso8601String(),
                ],
            ], Response::HTTP_OK);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_found',
                'title' => 'Not Found',
                'status' => Response::HTTP_NOT_FOUND,
                'detail' => 'Leave request not found.',
            ], Response::HTTP_NOT_FOUND);
        } catch (\Exception $e) {
            Log::error('Failed to fetch leave details', [
                'error' => $e->getMessage(),
                'leave_id' => $id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve leave details. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}

