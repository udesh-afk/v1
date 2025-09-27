<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Laundry\StoreLaundryRequest;
use App\Http\Requests\Laundry\UpdateLaundryStatusRequest;
use App\Http\Resources\LaundryRequestResource;
use App\Models\LaundryRequest;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class LaundryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('laundry_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('viewAny', LaundryRequest::class);

        $requests = LaundryRequest::query()
            ->with(['student', 'cycle'])
            ->where('tenant_id', Auth::user()->tenant_id)
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->orderByDesc('requested_at')
            ->paginate($request->integer('per_page', 25));

        return LaundryRequestResource::collection($requests)->response();
    }

    public function store(StoreLaundryRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('laundry_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('create', LaundryRequest::class);

        $data = $request->validated();

        $laundryRequest = LaundryRequest::query()->create([
            'tenant_id' => Auth::user()->tenant_id,
            'campus_id' => $data['campus_id'] ?? null,
            'hostel_id' => $data['hostel_id'] ?? null,
            'student_id' => $data['student_id'],
            'service_type' => $data['service_type'],
            'status' => 'queued',
            'bag_count' => $data['bag_count'] ?? 1,
            'requested_at' => now(),
            'special_instructions' => $data['special_instructions'] ?? null,
            'metadata' => $data['metadata'] ?? [],
        ]);

        return LaundryRequestResource::make($laundryRequest->load(['student']))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function updateStatus(LaundryRequest $laundryRequest, UpdateLaundryStatusRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('laundry_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $laundryRequest);

        $data = $request->validated();

        if ($laundryRequest->tenant_id !== Auth::user()->tenant_id) {
            abort(Response::HTTP_FORBIDDEN, 'Cannot modify cross-tenant laundry requests.');
        }

        DB::transaction(function () use ($laundryRequest, $data): void {
            $laundryRequest->forceFill([
                'status' => $data['status'],
                'laundry_cycle_id' => $data['laundry_cycle_id'] ?? null,
                'ready_at' => $data['ready_at'] ?? $laundryRequest->ready_at,
                'completed_at' => $data['completed_at'] ?? $laundryRequest->completed_at,
                'metadata' => array_merge($laundryRequest->metadata ?? [], $data['metadata'] ?? []),
            ])->save();
        });

        return LaundryRequestResource::make($laundryRequest->fresh(['student', 'cycle']))
            ->response()
            ->setStatusCode(Response::HTTP_ACCEPTED);
    }
}
