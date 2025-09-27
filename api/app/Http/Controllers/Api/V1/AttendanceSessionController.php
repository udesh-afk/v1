<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Attendance\StoreAttendanceLogRequest;
use App\Http\Requests\Attendance\StoreAttendanceSessionRequest;
use App\Http\Resources\AttendanceSessionResource;
use App\Models\AttendanceLog;
use App\Models\AttendanceSession;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class AttendanceSessionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('attendance_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('viewAny', AttendanceSession::class);

        $sessions = AttendanceSession::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->when($request->filled('kind'), fn ($query) => $query->where('kind', $request->string('kind')))
            ->latest('scheduled_at')
            ->paginate($request->integer('per_page', 25));

        return AttendanceSessionResource::collection($sessions)->response();
    }

    public function store(StoreAttendanceSessionRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('attendance_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('create', AttendanceSession::class);

        $session = AttendanceSession::query()->create([
            'tenant_id' => Auth::user()->tenant_id,
            'campus_id' => $request->integer('campus_id') ?: null,
            'hostel_id' => $request->integer('hostel_id') ?: null,
            'name' => $request->string('name'),
            'kind' => $request->string('kind'),
            'scheduled_at' => $request->date('scheduled_at'),
            'metadata' => $request->input('metadata', []),
        ]);

        return AttendanceSessionResource::make($session)
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function mark(AttendanceSession $session, StoreAttendanceLogRequest $request, int $studentId): JsonResponse
    {
        abort_unless(Feature::isEnabled('attendance_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $session);

        DB::transaction(function () use ($session, $request, $studentId): void {
            AttendanceLog::query()->updateOrCreate(
                [
                    'tenant_id' => $session->tenant_id,
                    'attendance_session_id' => $session->id,
                    'student_id' => $studentId,
                ],
                [
                    'status' => $request->string('status'),
                    'marked_at' => $request->date('marked_at'),
                    'marked_by' => Auth::id(),
                    'note' => $request->string('note'),
                    'metadata' => $request->input('metadata', []),
                ]
            );
        });

        return response()->json(status: Response::HTTP_CREATED);
    }
}
