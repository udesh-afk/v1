<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Sports\EnrollSportsEventRequest;
use App\Http\Requests\Sports\StoreSportsEventRequest;
use App\Http\Requests\Sports\UpdateEnrollmentStatusRequest;
use App\Http\Requests\Sports\UpdateSportsEventRequest;
use App\Http\Resources\SportsEventResource;
use App\Models\SportsEnrollment;
use App\Models\SportsEvent;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class SportsEventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('viewAny', SportsEvent::class);

        $events = SportsEvent::query()
            ->withCount('enrollments')
            ->where('tenant_id', Auth::user()->tenant_id)
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->when($request->filled('sport'), fn ($query) => $query->where('sport', $request->string('sport')))
            ->orderBy('scheduled_at')
            ->paginate($request->integer('per_page', 25));

        return SportsEventResource::collection($events)->response();
    }

    public function store(StoreSportsEventRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('create', SportsEvent::class);

        $data = $request->validated();
        $event = SportsEvent::query()->create([
            'tenant_id' => Auth::user()->tenant_id,
            'campus_id' => $data['campus_id'] ?? null,
            'hostel_id' => $data['hostel_id'] ?? null,
            'sport' => $data['sport'],
            'name' => $data['name'],
            'scheduled_at' => $data['scheduled_at'],
            'venue' => $data['venue'] ?? null,
            'capacity' => $data['capacity'] ?? 0,
            'metadata' => $data['metadata'] ?? [],
        ]);

        return SportsEventResource::make($event)
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(SportsEvent $sportsEvent, UpdateSportsEventRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $sportsEvent);

        if ($sportsEvent->tenant_id !== Auth::user()->tenant_id) {
            abort(Response::HTTP_FORBIDDEN, 'Cannot modify other tenant events.');
        }

        $sportsEvent->fill($request->validated());
        $sportsEvent->save();

        return SportsEventResource::make($sportsEvent)
            ->response()
            ->setStatusCode(Response::HTTP_ACCEPTED);
    }

    public function enroll(SportsEvent $sportsEvent, EnrollSportsEventRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $sportsEvent);

        if ($sportsEvent->tenant_id !== Auth::user()->tenant_id) {
            abort(Response::HTTP_FORBIDDEN, 'Cannot enroll student for another tenant event.');
        }

        $data = $request->validated();

        $enrollment = DB::transaction(function () use ($sportsEvent, $data) {
            return SportsEnrollment::query()->updateOrCreate(
                [
                    'tenant_id' => $sportsEvent->tenant_id,
                    'sports_event_id' => $sportsEvent->id,
                    'student_id' => $data['student_id'],
                ],
                [
                    'status' => $data['status'] ?? 'registered',
                    'enrolled_at' => now(),
                    'metadata' => $data['metadata'] ?? [],
                ]
            );
        });

        return response()->json([
            'data' => [
                'id' => (string) $enrollment->id,
                'status' => $enrollment->status,
            ],
        ], Response::HTTP_ACCEPTED);
    }

    public function updateEnrollment(SportsEvent $sportsEvent, SportsEnrollment $enrollment, UpdateEnrollmentStatusRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $sportsEvent);

        if ($sportsEvent->tenant_id !== Auth::user()->tenant_id || $enrollment->tenant_id !== Auth::user()->tenant_id) {
            abort(Response::HTTP_FORBIDDEN, 'Cannot modify enrollment from another tenant.');
        }

        if ($enrollment->sports_event_id !== $sportsEvent->id) {
            abort(Response::HTTP_BAD_REQUEST, 'Enrollment does not belong to the supplied event.');
        }

        $data = $request->validated();

        $enrollment->forceFill([
            'status' => $data['status'],
            'attended_at' => $data['attended_at'] ?? $enrollment->attended_at,
            'metadata' => array_merge($enrollment->metadata ?? [], $data['metadata'] ?? []),
        ])->save();

        return response()->json(status: Response::HTTP_ACCEPTED);
    }
}
