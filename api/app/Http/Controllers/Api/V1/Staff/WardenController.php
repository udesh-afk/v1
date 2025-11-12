<?php

namespace App\Http\Controllers\Api\V1\Staff;

use App\Http\Controllers\Controller;
use App\Models\Room;
use App\Models\Student;
use App\Domain\Tickets\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class WardenController extends Controller
{
    /**
     * Get rooms under warden's hostel
     */
    public function rooms(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Warden')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only wardens can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            // Get warden's assigned hostel(s) from staff assignments
            // Note: Role check is already done above, so we just get assigned hostels
            $hostelIds = $user->staffHostels()
                ->pluck('hostels.id')
                ->toArray();
            
            if (empty($hostelIds)) {
                return response()->json([
                    'data' => [],
                    'message' => 'No hostels assigned to this warden',
                ], Response::HTTP_OK);
            }

            $rooms = Room::whereIn('hostel_id', $hostelIds)
                ->with(['hostel', 'bed'])
                ->orderBy('floor')
                ->orderBy('room_no')
                ->get()
                ->map(function ($room) {
                    return [
                        'id' => (string) $room->id,
                        'room_no' => $room->room_no,
                        'floor' => $room->floor,
                        'capacity' => $room->capacity,
                        'occupied' => $room->occupied_beds_count ?? 0,
                        'hostel_id' => (string) $room->hostel_id,
                        'hostel_name' => $room->hostel?->name,
                    ];
                });

            return response()->json([
                'data' => $rooms,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch warden rooms', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve rooms. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get students under warden's hostel
     */
    public function students(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Warden')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only wardens can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            // Get warden's assigned hostel(s)
            // Note: Role check is already done above, so we just get assigned hostels
            $hostelIds = $user->staffHostels()
                ->pluck('hostels.id')
                ->toArray();
            
            if (empty($hostelIds)) {
                return response()->json([
                    'data' => [],
                ], Response::HTTP_OK);
            }

            $students = Student::whereIn('hostel_id', $hostelIds)
                ->with(['user', 'hostel', 'campus', 'roomBed.room'])
                ->get()
                ->map(function ($student) {
                    return [
                        'id' => (string) $student->id,
                        'map_student_id' => $student->map_student_id,
                        'name' => $student->user?->name,
                        'phone' => $student->user?->phone,
                        'email' => $student->user?->email,
                        'roll_no' => $student->roll_no,
                        'program' => $student->program,
                        'year_of_study' => $student->year_of_study,
                        'hostel_name' => $student->hostel?->name,
                        'room_no' => $student->roomBed?->room?->room_no,
                        'bed_no' => $student->roomBed?->bed_no,
                    ];
                });

            return response()->json([
                'data' => $students,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch warden students', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve students. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get requests/tickets assigned to warden
     */
    public function requests(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Warden')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only wardens can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            $today = $request->boolean('today', false);
            
            // Get warden's assigned hostel(s)
            // Note: Role check is already done above, so we just get assigned hostels
            $hostelIds = $user->staffHostels()
                ->pluck('hostels.id')
                ->toArray();

            $query = Ticket::whereIn('hostel_id', $hostelIds)
                ->with(['hostel', 'reporterStudent.user']);
            
            if ($today) {
                $query->whereDate('created_at', today());
            }
            
            $limit = $request->integer('limit', 50);
            
            $requests = $query->latest()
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
                    ];
                });

            return response()->json([
                'data' => $requests,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch warden requests', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve requests. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get warden's daily checklist
     */
    public function checklist(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Warden')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only wardens can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            // For now, return a simple checklist structure
            // Can be expanded based on actual checklist requirements
            $checklist = [
                [
                    'id' => '1',
                    'title' => 'Morning Attendance',
                    'description' => 'Mark attendance for all rooms',
                    'status' => 'pending',
                    'due_time' => '09:00',
                ],
                [
                    'id' => '2',
                    'title' => 'Room Inspection',
                    'description' => 'Inspect all rooms for cleanliness',
                    'status' => 'pending',
                    'due_time' => '14:00',
                ],
                [
                    'id' => '3',
                    'title' => 'Evening Attendance',
                    'description' => 'Mark evening attendance',
                    'status' => 'pending',
                    'due_time' => '20:00',
                ],
            ];

            return response()->json([
                'data' => $checklist,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch warden checklist', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve checklist. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get unmarked students for today's attendance session
     * Phase 1.5: Warden Unmarked Student Tracking
     */
    public function unmarkedStudents(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Warden')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/forbidden',
                'title' => 'Forbidden',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only wardens can access this endpoint.',
            ], Response::HTTP_FORBIDDEN);
        }

        try {
            // Get warden's assigned hostel(s)
            // Note: Role check is already done above, so we just get assigned hostels
            $hostelIds = $user->staffHostels()
                ->pluck('hostels.id')
                ->toArray();
            
            if (empty($hostelIds)) {
                return response()->json([
                    'data' => [],
                    'count' => 0,
                ], Response::HTTP_OK);
            }

            // Find today's attendance session
            $session = \App\Domain\Attendance\Models\AttendanceSession::query()
                ->where('tenant_id', $user->tenant_id)
                ->whereIn('hostel_id', $hostelIds)
                ->where('kind', 'night_check')
                ->whereDate('scheduled_at', now()->toDateString())
                ->where('status', 'open')
                ->first();

            if (!$session) {
                return response()->json([
                    'data' => [],
                    'count' => 0,
                    'message' => 'No active attendance session for today',
                ], Response::HTTP_OK);
            }

            // Get all students in warden's hostels
            $allStudentIds = Student::whereIn('hostel_id', $hostelIds)
                ->pluck('id')
                ->toArray();

            // Get marked student IDs for today's session
            $markedStudentIds = \App\Domain\Attendance\Models\AttendanceMark::query()
                ->where('attendance_session_id', $session->id)
                ->whereIn('student_id', $allStudentIds)
                ->pluck('student_id')
                ->toArray();

            // Get students on approved leave (should not be marked)
            $leaveDeriver = app(\App\Services\Attendance\LeaveDeriver::class);
            $leaveStudentIds = $leaveDeriver->leaveStudentIds($session)->toArray();

            // Unmarked = All students - Marked - On Leave
            $unmarkedStudentIds = array_diff(
                $allStudentIds,
                $markedStudentIds,
                $leaveStudentIds
            );

            if (empty($unmarkedStudentIds)) {
                return response()->json([
                    'data' => [],
                    'count' => 0,
                ], Response::HTTP_OK);
            }

            // Get unmarked student details grouped by room
            $unmarkedStudents = Student::whereIn('id', $unmarkedStudentIds)
                ->with(['user', 'hostel', 'roomBed.room'])
                ->get()
                ->map(function ($student) {
                    return [
                        'student_id' => (string) $student->id,
                        'name' => $student->user?->name,
                        'hostel_name' => $student->hostel?->name,
                        'room_no' => $student->roomBed?->room?->room_no ?? 'N/A',
                    ];
                })
                ->groupBy('room_no')
                ->map(function ($students, $roomNo) {
                    return [
                        'room_no' => $roomNo,
                        'count' => $students->count(),
                        'students' => $students->values(),
                    ];
                })
                ->values();

            return response()->json([
                'data' => $unmarkedStudents,
                'count' => count($unmarkedStudentIds),
                'session_id' => $session->id,
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            Log::error('Failed to fetch unmarked students', [
                'error' => $e->getMessage(),
                'user_id' => $user->id,
            ]);

            return response()->json([
                'type' => 'https://map-hms.dev/errors/fetch_failed',
                'title' => 'Fetch Failed',
                'status' => Response::HTTP_INTERNAL_SERVER_ERROR,
                'detail' => 'Failed to retrieve unmarked students. Please try again.',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}

