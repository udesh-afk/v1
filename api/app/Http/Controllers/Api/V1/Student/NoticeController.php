<?php

namespace App\Http\Controllers\Api\V1\Student;

use App\Http\Controllers\Controller;
use App\Models\Notice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class NoticeController extends Controller
{
    /**
     * Get public notices visible to students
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
            $student = $user->student;
            $category = $request->input('category'); // all, urgent, events, general
            $limit = $request->integer('limit', 50);
            
            $query = Notice::where('status', 'published')
                ->where(function ($q) use ($student) {
                    // Notices for all students
                    $q->where('audience', 'all')
                      // Or for specific campus
                      ->orWhere('campus_id', $student->campus_id)
                      // Or for specific hostel
                      ->orWhere('hostel_id', $student->hostel_id);
                })
                ->where(function ($q) {
                    // Only active notices
                    $q->whereNull('publish_at')
                      ->orWhere('publish_at', '<=', now());
                })
                ->where(function ($q) {
                    // Not expired
                    $q->whereNull('expires_at')
                      ->orWhere('expires_at', '>=', now());
                });
            
            // Filter by category if provided
            if ($category && $category !== 'all') {
                $query->where('category', $category);
            }
            
            $notices = $query->latest('published_at')
                ->limit($limit)
                ->get()
                ->map(function ($notice) {
                    return [
                        'id' => (string) $notice->id,
                        'title' => $notice->title,
                        'description' => $notice->body,
                        'category' => $notice->category ?? 'general',
                        'priority' => $notice->priority ?? 'normal',
                        'published_at' => $notice->published_at?->toIso8601String(),
                        'expires_at' => $notice->expires_at?->toIso8601String(),
                        'created_at' => $notice->created_at->toIso8601String(),
                    ];
                });

            return response()->json([
                'data' => $notices,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch notices for student', [
                'error' => $e->getMessage(),
                'student_id' => $user->student->id,
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve notices. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get single notice details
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
            $student = $user->student;
            
            $notice = Notice::where('id', $id)
                ->where('status', 'published')
                ->where(function ($q) use ($student) {
                    $q->where('audience', 'all')
                      ->orWhere('campus_id', $student->campus_id)
                      ->orWhere('hostel_id', $student->hostel_id);
                })
                ->with('attachments')
                ->firstOrFail();

            return response()->json([
                'data' => [
                    'id' => (string) $notice->id,
                    'title' => $notice->title,
                    'body' => $notice->body,
                    'category' => $notice->category ?? 'general',
                    'priority' => $notice->priority ?? 'normal',
                    'published_at' => $notice->published_at?->toIso8601String(),
                    'expires_at' => $notice->expires_at?->toIso8601String(),
                    'attachments' => $notice->attachments->map(fn($att) => [
                        'id' => (string) $att->id,
                        'filename' => $att->filename,
                        'url' => $att->url,
                    ]),
                ],
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/not_found',
                'title' => 'Not Found',
                'status' => Response::HTTP_NOT_FOUND,
                'detail' => 'Notice not found.',
            ], Response::HTTP_NOT_FOUND);
        }
    }
}

