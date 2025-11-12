<?php

namespace App\Http\Controllers\Api\V1\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class ProfileController extends Controller
{
    /**
     * Get student profile
     * 
     * This is an alias to /auth/me for easier mobile integration
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthenticated',
                'title' => 'Unauthenticated',
                'status' => Response::HTTP_UNAUTHORIZED,
                'detail' => 'You must be logged in to access this endpoint.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        try {
            $tenant = tenancy()->tenant;
            $logoUrl = null;
            
            // Get tenant logo from settings
            if ($tenant && $tenant->settings) {
                $logoPath = data_get($tenant->settings, 'branding.logo_path');
                if ($logoPath) {
                    // If stored in S3, generate presigned URL, otherwise use public URL
                    if (config('filesystems.default') === 's3') {
                        try {
                            $logoUrl = \Illuminate\Support\Facades\Storage::disk('s3')->temporaryUrl(
                                $logoPath,
                                now()->addHours(24)
                            );
                        } catch (\Exception $e) {
                            \Illuminate\Support\Facades\Log::warning('Failed to generate tenant logo URL', [
                                'error' => $e->getMessage(),
                                'logo_path' => $logoPath,
                            ]);
                        }
                    } else {
                        $logoUrl = \Illuminate\Support\Facades\Storage::url($logoPath);
                    }
                }
            }

            $response = [
                'id' => (string) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'kind' => $user->kind,
                'tenant_id' => (string) $user->tenant_id,
                'tenant_logo_url' => $logoUrl,
            ];

            // Add student-specific data
            // Note: Student is in tenant database, so we need to query it separately
            if ($user->kind === 'student' && $user->tenant_id) {
                try {
                    // Initialize tenant context to access student data
                    $tenant = \App\Models\Tenant::find($user->tenant_id);
                    if ($tenant) {
                        tenancy()->initialize($tenant);
                        
                        $student = \App\Models\Student::where('user_id', $user->id)
                            ->with(['hostel', 'roomAllocations.bed.room.hostel'])
                            ->first();
                        
                        if ($student) {
                            $response['student'] = [
                                'id' => (string) $student->id,
                                'student_uid' => $student->student_uid,
                                'map_student_id' => $student->map_student_id,
                                'roll_no' => $student->roll_no,
                                'hostel_id' => $student->hostel_id ? (string) $student->hostel_id : null,
                                'hostel_name' => $student->hostel?->name,
                                'year_of_study' => $student->year_of_study,
                                'program' => $student->program,
                                'admission_year' => $student->admission_year,
                            ];
                            
                            // Add room allocation details if available
                            $roomAllocation = $student->roomAllocations()->latest()->first();
                            if ($roomAllocation && $roomAllocation->bed) {
                                $room = $roomAllocation->bed->room;
                                $response['student']['room_allocation'] = [
                                    'room_id' => (string) $room->id,
                                    'room_number' => $room->number,
                                    'bed_id' => (string) $roomAllocation->bed->id,
                                    'bed_number' => $roomAllocation->bed->number ?? $roomAllocation->bed->code,
                                    'floor' => $room->floor,
                                    'hostel_name' => $room->hostel?->name,
                                ];
                            }
                        }
                        
                        tenancy()->end();
                    }
                } catch (\Exception $e) {
                    Log::warning('Failed to load student data', [
                        'error' => $e->getMessage(),
                        'user_id' => $user->id,
                    ]);
                    // Continue without student data
                }
            }

            return response()->json([
                'data' => $response,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch student profile', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve profile. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}

