<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Laundry\StoreLaundryCycleRequest;
use App\Http\Resources\LaundryCycleResource;
use App\Models\LaundryCycle;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class LaundryCycleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('laundry_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('viewAny', LaundryCycle::class);

        $cycles = LaundryCycle::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->latest('created_at')
            ->paginate($request->integer('per_page', 25));

        return LaundryCycleResource::collection($cycles)->response();
    }

    public function store(StoreLaundryCycleRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('laundry_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('create', LaundryCycle::class);

        $cycle = LaundryCycle::query()->create([
            'tenant_id' => Auth::user()->tenant_id,
            'hostel_id' => $request->integer('hostel_id') ?: null,
            'machine_label' => $request->string('machine_label'),
            'status' => 'scheduled',
            'metadata' => $request->input('metadata', []),
        ]);

        return LaundryCycleResource::make($cycle)
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }
}
