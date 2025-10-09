<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Sports\ReturnEquipmentRequest;
use App\Http\Requests\Sports\StoreEquipmentLoanRequest;
use App\Http\Resources\SportsEquipmentLoanResource;
use App\Models\SportsEquipmentLoan;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class SportsEquipmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('viewAny', SportsEquipmentLoan::class);

        $loans = SportsEquipmentLoan::query()
            ->with('student')
            ->where('tenant_id', Auth::user()->tenant_id)
            ->when($request->boolean('open_only', false), fn ($query) => $query->whereNull('returned_at'))
            ->latest('checked_out_at')
            ->paginate($request->integer('per_page', 25));

        return SportsEquipmentLoanResource::collection($loans)->response();
    }

    public function store(StoreEquipmentLoanRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('create', SportsEquipmentLoan::class);

        $data = $request->validated();

        $loan = SportsEquipmentLoan::query()->create([
            'tenant_id' => Auth::user()->tenant_id,
            'student_id' => $data['student_id'],
            'item_name' => $data['item_name'],
            'checked_out_at' => now(),
            'due_at' => $data['due_at'] ?? null,
            'condition_notes' => $data['condition_notes'] ?? null,
            'metadata' => $data['metadata'] ?? [],
        ]);

        return SportsEquipmentLoanResource::make($loan->load('student'))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function return(SportsEquipmentLoan $sportsEquipmentLoan, ReturnEquipmentRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $sportsEquipmentLoan);

        if ($sportsEquipmentLoan->tenant_id !== Auth::user()->tenant_id) {
            abort(Response::HTTP_FORBIDDEN, 'Cannot modify other tenant equipment.');
        }

        $data = $request->validated();

        DB::transaction(function () use ($sportsEquipmentLoan, $data): void {
            $sportsEquipmentLoan->forceFill([
                'returned_at' => $data['returned_at'] ?? now(),
                'condition_notes' => $data['condition_notes'] ?? $sportsEquipmentLoan->condition_notes,
                'metadata' => array_merge($sportsEquipmentLoan->metadata ?? [], $data['metadata'] ?? []),
            ])->save();
        });

        return SportsEquipmentLoanResource::make($sportsEquipmentLoan->fresh('student'))
            ->response()
            ->setStatusCode(Response::HTTP_ACCEPTED);
    }
}
