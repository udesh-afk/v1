<?php

namespace App\Http\Controllers\Api\V1\Student;

use App\Domain\GuestEntries\Models\GuestEntry;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\Response;

class GuestEntryController extends Controller
{
    /**
     * Get student's own guest entries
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
            $guestEntries = GuestEntry::where('student_id', $user->student->id)
                ->latest('submitted_at')
                ->get()
                ->map(function ($guestEntry) {
                    return [
                        'id' => (string) $guestEntry->id,
                        'unique_id' => $guestEntry->unique_id,
                        'title' => $guestEntry->title,
                        'description' => $guestEntry->description,
                        'guests' => $guestEntry->guests,
                        'primary_contact_mobile' => $guestEntry->primary_contact_mobile,
                        'visit_date' => $guestEntry->visit_date->format('Y-m-d'),
                        'check_in_time' => $guestEntry->check_in_time ? $guestEntry->check_in_time->format('H:i') : null,
                        'check_out_time' => $guestEntry->check_out_time ? $guestEntry->check_out_time->format('H:i') : null,
                        'purpose_to_visit' => $guestEntry->purpose_to_visit,
                        'status' => $guestEntry->status,
                        'rejection_reason' => $guestEntry->rejection_reason,
                        'submitted_date' => $guestEntry->submitted_at->format('Y-m-d H:i:s'),
                        'created_at' => $guestEntry->created_at->toIso8601String(),
                    ];
                });

            return response()->json([
                'data' => $guestEntries,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch student guest entries', [
                'error' => $e->getMessage(),
                'student_id' => $user->student->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve guest entries. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Create new guest entry request
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->student) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_a_student',
                'title' => 'Not a Student',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only students can create guest entries.',
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'guests' => 'required|array|min:1|max:4', // Up to 4 guests
            'guests.*.name' => 'required|string|max:255',
            'guests.*.phone' => 'nullable|string|max:20',
            'guests.*.relationship' => 'required|string|max:100',
            'guests.*.id_type' => 'required|in:aadhar_card,driving_license,passport,voter_id',
            'guests.*.id_number' => 'required|string|max:50',
            'primary_contact_mobile' => 'required|string|max:20',
            'visit_date' => 'required|date',
            'check_in_time' => 'required|string|date_format:H:i',
            'check_out_time' => 'required|string|date_format:H:i|after:check_in_time',
            'purpose_to_visit' => 'required|string|max:500',
            'idempotency_key' => 'nullable|string|max:255',
        ]);

        try {
            $idempotencyKey = $validated['idempotency_key'] ?? Str::uuid()->toString();
            
            // Check for duplicate
            $existingGuestEntry = GuestEntry::where('idempotency_key', $idempotencyKey)->first();
            if ($existingGuestEntry) {
                return response()->json([
                    'data' => [
                        'id' => (string) $existingGuestEntry->id,
                        'unique_id' => $existingGuestEntry->unique_id,
                        'message' => 'Guest entry request already created',
                    ],
                ], Response::HTTP_OK);
            }

            $guestEntry = GuestEntry::create([
                'student_id' => $user->student->id,
                'hostel_id' => $user->student->hostel_id ?? null,
                'title' => 'Parents Visit',
                'description' => $validated['purpose_to_visit'],
                'guests' => $validated['guests'],
                'primary_contact_mobile' => $validated['primary_contact_mobile'],
                'visit_date' => $validated['visit_date'],
                'check_in_time' => $validated['check_in_time'],
                'check_out_time' => $validated['check_out_time'],
                'purpose_to_visit' => $validated['purpose_to_visit'],
                'status' => 'pending',
                'submitted_at' => now(),
                'idempotency_key' => $idempotencyKey,
            ]);

            return response()->json([
                'message' => 'Guest entry request created successfully',
                'data' => [
                    'id' => (string) $guestEntry->id,
                    'unique_id' => $guestEntry->unique_id,
                ],
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            Log::error('Failed to create guest entry request', [
                'error' => $e->getMessage(),
                'student_id' => $user->student->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/create_failed',
                'title' => 'Create Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to create guest entry request. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get specific guest entry details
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
            $guestEntry = GuestEntry::where('id', $id)
                ->where('student_id', $user->student->id)
                ->firstOrFail();

            return response()->json([
                'data' => [
                    'id' => (string) $guestEntry->id,
                    'unique_id' => $guestEntry->unique_id,
                    'title' => $guestEntry->title,
                    'description' => $guestEntry->description,
                    'guests' => $guestEntry->guests,
                    'primary_contact_mobile' => $guestEntry->primary_contact_mobile,
                    'visit_date' => $guestEntry->visit_date->format('Y-m-d'),
                    'check_in_time' => $guestEntry->check_in_time ? $guestEntry->check_in_time->format('H:i') : null,
                    'check_out_time' => $guestEntry->check_out_time ? $guestEntry->check_out_time->format('H:i') : null,
                    'purpose_to_visit' => $guestEntry->purpose_to_visit,
                    'status' => $guestEntry->status,
                    'rejection_reason' => $guestEntry->rejection_reason,
                    'submitted_date' => $guestEntry->submitted_at->format('Y-m-d H:i:s'),
                    'created_at' => $guestEntry->created_at->toIso8601String(),
                ],
            ], Response::HTTP_OK);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_found',
                'title' => 'Not Found',
                'status' => Response::HTTP_NOT_FOUND,
                'detail' => 'Guest entry request not found.',
            ], Response::HTTP_NOT_FOUND);
        } catch (\Exception $e) {
            Log::error('Failed to fetch guest entry details', [
                'error' => $e->getMessage(),
                'guest_entry_id' => $id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve guest entry details. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}

