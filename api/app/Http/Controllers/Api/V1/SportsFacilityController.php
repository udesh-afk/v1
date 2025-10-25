<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\SportsFacilityResource;
use App\Models\SportsFacility;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class SportsFacilityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('viewAny', SportsFacility::class);

        $facilities = SportsFacility::query()
            ->where('is_active', true)
            ->when($request->filled('hostel_id'), fn ($query) => $query->where('hostel_id', $request->integer('hostel_id')))
            ->when($request->filled('type'), fn ($query) => $query->where('type', $request->string('type')))
            ->with(['hostel'])
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => SportsFacilityResource::collection($facilities)
        ]);
    }

    public function show(SportsFacility $facility): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('view', $facility);

        return response()->json([
            'data' => SportsFacilityResource::make($facility->load(['hostel']))
        ]);
    }

    public function availability(Request $request, SportsFacility $facility): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('view', $facility);

        $request->validate([
            'date' => 'required|date',
            'duration' => 'integer|min:30|max:480|default:60',
        ]);

        $date = $request->date('date');
        $duration = $request->integer('duration', 60);

        $availableSlots = $facility->getAvailableSlots($date, $duration);

        return response()->json([
            'data' => [
                'facility' => SportsFacilityResource::make($facility),
                'date' => $date->format('Y-m-d'),
                'duration_minutes' => $duration,
                'available_slots' => $availableSlots,
                'total_slots' => count($availableSlots),
            ]
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('create', SportsFacility::class);

        $validated = $request->validate([
            'hostel_id' => 'required|integer|exists:hostels,id',
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:50',
            'open_time' => 'required|date_format:H:i',
            'close_time' => 'required|date_format:H:i|after:open_time',
            'capacity' => 'required|integer|min:1|max:500',
            'description' => 'nullable|string|max:1000',
            'rules' => 'nullable|array',
            'is_active' => 'boolean|default:true',
        ]);

        $facility = SportsFacility::create($validated);

        return response()->json([
            'data' => SportsFacilityResource::make($facility->load(['hostel']))
        ], Response::HTTP_CREATED);
    }

    public function update(Request $request, SportsFacility $facility): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $facility);

        $validated = $request->validate([
            'name' => 'string|max:255',
            'type' => 'string|max:50',
            'open_time' => 'date_format:H:i',
            'close_time' => 'date_format:H:i|after:open_time',
            'capacity' => 'integer|min:1|max:500',
            'description' => 'nullable|string|max:1000',
            'rules' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        $facility->fill($validated);
        $facility->save();

        return response()->json([
            'data' => SportsFacilityResource::make($facility->load(['hostel']))
        ]);
    }

    public function destroy(SportsFacility $facility): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('delete', $facility);

        // Check if facility has active bookings
        if ($facility->activeBookings()->exists()) {
            return response()->json([
                'error' => 'Cannot delete facility with active bookings'
            ], Response::HTTP_CONFLICT);
        }

        $facility->delete();

        return response()->json(null, Response::HTTP_NO_CONTENT);
    }
}
