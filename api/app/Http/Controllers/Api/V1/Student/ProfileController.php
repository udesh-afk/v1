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
            if ($user->student) {
                $response['student'] = [
                    'id' => (string) $user->student->id,
                    'map_student_id' => $user->student->map_student_id,
                    'roll_no' => $user->student->roll_no,
                    'enrollment_no' => $user->student->enrollment_no,
                    'campus_id' => $user->student->campus_id ? (string) $user->student->campus_id : null,
                    'hostel_id' => $user->student->hostel_id ? (string) $user->student->hostel_id : null,
                    'room_id' => $user->student->room_id ? (string) $user->student->room_id : null,
                    'year_of_study' => $user->student->year_of_study,
                    'program' => $user->student->program,
                    'branch' => $user->student->branch,
                ];
                
                // Add room details if allocated
                if ($user->student->roomBed) {
                    $response['student']['room_allocation'] = [
                        'room_number' => $user->student->roomBed->room?->room_no,
                        'bed_number' => $user->student->roomBed->bed_no,
                        'floor' => $user->student->roomBed->room?->floor,
                        'hostel_name' => $user->student->roomBed->room?->hostel?->name,
                    ];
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

