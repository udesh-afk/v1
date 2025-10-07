<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\SportsEquipmentLoanStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Sports\StoreSportsEquipmentLoanRequest;
use App\Http\Requests\Sports\UpdateSportsEquipmentLoanRequest;
use App\Http\Resources\SportsEquipmentLoanResource;
use App\Models\SportsEquipmentLoan;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class SportsEquipmentLoanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('viewAny', SportsEquipmentLoan::class);

        $loans = SportsEquipmentLoan::query()
            ->with(['student'])
            ->where('tenant_id', Auth::user()->tenant_id)
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->input('status')))
            ->when($request->filled('student_id'), fn ($query) => $query->where('student_id', $request->integer('student_id')))
            ->when($request->filled('overdue'), function ($query) use ($request) {
                if ($request->boolean('overdue')) {
                    $query->where('status', SportsEquipmentLoanStatus::CHECKED_OUT)
                          ->where('due_at', '<', now());
                }
            })
            ->orderBy('checked_out_at', 'desc')
            ->paginate($request->integer('per_page', 25));

        return SportsEquipmentLoanResource::collection($loans)->response();
    }

    public function store(StoreSportsEquipmentLoanRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('create', SportsEquipmentLoan::class);

        $data = $request->validated();
        $loan = SportsEquipmentLoan::query()->create([
            'tenant_id' => Auth::user()->tenant_id,
            'student_id' => $data['student_id'],
            'item_name' => $data['item_name'],
            'item_description' => $data['item_description'] ?? null,
            'quantity' => $data['quantity'] ?? 1,
            'checked_out_at' => now(),
            'due_at' => $data['due_at'],
            'condition_notes' => $data['condition_notes'] ?? null,
            'status' => SportsEquipmentLoanStatus::CHECKED_OUT,
            'metadata' => $data['metadata'] ?? [],
        ]);

        return SportsEquipmentLoanResource::make($loan)
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function show(SportsEquipmentLoan $loan): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('view', $loan);

        return SportsEquipmentLoanResource::make($loan)->response();
    }

    public function update(SportsEquipmentLoan $loan, UpdateSportsEquipmentLoanRequest $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('update', $loan);

        $data = $request->validated();
        $loan->fill($data);
        $loan->save();

        return SportsEquipmentLoanResource::make($loan)->response();
    }

    public function return(SportsEquipmentLoan $loan, Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('return', $loan);

        $conditionNotes = $request->input('return_condition_notes');

        $success = $loan->markAsReturned($conditionNotes);

        if (!$success) {
            abort(Response::HTTP_INTERNAL_SERVER_ERROR, 'Failed to mark equipment as returned');
        }

        return response()->json([
            'data' => [
                'id' => (string) $loan->id,
                'status' => $loan->status->value,
                'returned_at' => $loan->returned_at?->toISOString(),
            ],
        ], Response::HTTP_ACCEPTED);
    }

    public function markLost(SportsEquipmentLoan $loan, Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('markLost', $loan);

        $notes = $request->input('notes');

        $success = $loan->markAsLost($notes);

        if (!$success) {
            abort(Response::HTTP_INTERNAL_SERVER_ERROR, 'Failed to mark equipment as lost');
        }

        return response()->json([
            'data' => [
                'id' => (string) $loan->id,
                'status' => $loan->status->value,
            ],
        ], Response::HTTP_ACCEPTED);
    }

    public function markDamaged(SportsEquipmentLoan $loan, Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('markDamaged', $loan);

        $notes = $request->input('notes');

        $loan->status = SportsEquipmentLoanStatus::DAMAGED;
        
        if ($notes) {
            $loan->condition_notes = ($loan->condition_notes ?? '') . "\nDamaged: " . $notes;
        }

        $success = $loan->save();

        if (!$success) {
            abort(Response::HTTP_INTERNAL_SERVER_ERROR, 'Failed to mark equipment as damaged');
        }

        return response()->json([
            'data' => [
                'id' => (string) $loan->id,
                'status' => $loan->status->value,
            ],
        ], Response::HTTP_ACCEPTED);
    }

    public function extend(SportsEquipmentLoan $loan, Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('extend', $loan);

        $request->validate([
            'new_due_date' => 'required|date|after:now',
            'reason' => 'nullable|string|max:255',
        ]);

        $newDueDate = $request->date('new_due_date');
        $reason = $request->input('reason');

        $success = $loan->extendDueDate($newDueDate, $reason);

        if (!$success) {
            abort(Response::HTTP_UNPROCESSABLE_ENTITY, 'Cannot extend loan for inactive equipment');
        }

        return response()->json([
            'data' => [
                'id' => (string) $loan->id,
                'due_at' => $loan->due_at->toISOString(),
            ],
        ], Response::HTTP_ACCEPTED);
    }

    public function destroy(SportsEquipmentLoan $loan): JsonResponse
    {
        abort_unless(Feature::isEnabled('sports_module'), Response::HTTP_NOT_FOUND);

        $this->authorize('delete', $loan);

        $loan->delete();

        return response()->json(null, Response::HTTP_NO_CONTENT);
    }
}



