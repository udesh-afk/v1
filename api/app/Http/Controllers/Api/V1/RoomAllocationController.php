<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoomAllocation\StoreRoomAllocationRequest;
use App\Http\Requests\RoomAllocation\UpdateRoomAllocationRequest;
use App\Http\Resources\RoomAllocationResource;
use App\Models\RoomAllocation;
use App\Models\RoomBed;
use App\Models\Student;
use Illuminate\Database\DatabaseManager;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RoomAllocationController extends Controller
{
    public function __construct(private readonly DatabaseManager $db) {}

    /**
     * @return AnonymousResourceCollection<RoomAllocation>
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', RoomAllocation::class);

        $query = RoomAllocation::query()
            ->with(['student', 'roomBed.room', 'roomBed.blockedPeriods' => fn ($blocked) => $blocked->whereNull('effective_to')])
            ->where('tenant_id', Auth::user()->tenant_id)
            ->when($request->boolean('active', true), fn ($builder) => $builder->where('is_active', true))
            ->when($hostelId = $request->input('hostel_id'), fn ($builder) => $builder->where('hostel_id', $hostelId))
            ->when($roomId = $request->input('room_id'), fn ($builder) => $builder->whereHas('roomBed', fn ($bedQuery) => $bedQuery->where('room_id', $roomId)))
            ->when($studentId = $request->input('student_id'), fn ($builder) => $builder->where('student_id', $studentId))
            ->orderByDesc('effective_from');

        $allocations = $query->paginate($request->integer('per_page', 25));

        return RoomAllocationResource::collection($allocations);
    }

    public function store(StoreRoomAllocationRequest $request): RoomAllocationResource
    {
        $this->authorize('create', RoomAllocation::class);

        $data = $request->validated();

        $student = Student::query()
            ->whereKey($data['student_id'])
            ->where('tenant_id', Auth::user()->tenant_id)
            ->firstOrFail();

        $bed = RoomBed::query()
            ->with(['blockedPeriods' => fn ($blocked) => $blocked->whereNull('effective_to')])
            ->whereKey($data['room_bed_id'])
            ->where('tenant_id', Auth::user()->tenant_id)
            ->firstOrFail();

        $allocation = $this->db->transaction(function () use ($data, $student, $bed) {
            $effectiveFrom = Carbon::parse($data['effective_from']);

            RoomAllocation::query()
                ->where('tenant_id', $student->tenant_id)
                ->where('student_id', $student->id)
                ->where('is_active', true)
                ->lockForUpdate()
                ->get()
                ->each(function (RoomAllocation $allocation) use ($effectiveFrom): void {
                    $allocation->forceFill([
                        'is_active' => false,
                        'effective_to' => $effectiveFrom,
                    ])->save();

                    $allocation->roomBed->forceFill([
                        'status' => 'available',
                        'released_at' => $effectiveFrom,
                    ])->save();
                });

            $this->ensureBedIsAllocatable($bed, $effectiveFrom);

            $allocation = RoomAllocation::query()->create([
                'tenant_id' => $student->tenant_id,
                'student_id' => $student->id,
                'room_bed_id' => $bed->id,
                'hostel_id' => $bed->hostel_id,
                'effective_from' => $effectiveFrom,
                'note' => Arr::get($data, 'note'),
                'is_active' => true,
            ]);

            $bed->forceFill([
                'status' => 'occupied',
                'occupied_at' => $effectiveFrom,
                'released_at' => null,
            ])->save();

            return $allocation;
        });

        return RoomAllocationResource::make($allocation->load(['student', 'roomBed.room']));
    }

    public function update(UpdateRoomAllocationRequest $request, RoomAllocation $roomAllocation): RoomAllocationResource
    {
        $this->authorize('update', $roomAllocation);

        $data = $request->validated();

        $allocation = $this->db->transaction(function () use ($roomAllocation, $data) {
            if (isset($data['room_bed_id']) && $data['room_bed_id'] !== $roomAllocation->room_bed_id) {
                $newBed = RoomBed::query()
                    ->with(['blockedPeriods' => fn ($blocked) => $blocked->whereNull('effective_to')])
                    ->whereKey($data['room_bed_id'])
                    ->where('tenant_id', $roomAllocation->tenant_id)
                    ->firstOrFail();

                $this->ensureBedIsAllocatable($newBed, $roomAllocation->effective_from ?? now());

                $roomAllocation->roomBed->forceFill([
                    'status' => 'available',
                    'released_at' => now(),
                ])->save();

                $roomAllocation->forceFill([
                    'room_bed_id' => $newBed->id,
                    'hostel_id' => $newBed->hostel_id,
                ]);

                $newBed->forceFill([
                    'status' => 'occupied',
                    'occupied_at' => $roomAllocation->effective_from,
                    'released_at' => null,
                ])->save();
            }

            if (isset($data['effective_to'])) {
                $effectiveTo = Carbon::parse($data['effective_to']);
                if ($effectiveTo->lt($roomAllocation->effective_from)) {
                    $this->throwValidationError('effective_to', 'Checkout must be after move-in time.');
                }
                $roomAllocation->forceFill([
                    'effective_to' => $effectiveTo,
                    'is_active' => false,
                ]);
                $roomAllocation->roomBed->forceFill([
                    'status' => 'available',
                    'released_at' => $effectiveTo,
                ])->save();
            }

            if (isset($data['note'])) {
                $roomAllocation->note = $data['note'];
            }

            $roomAllocation->save();

            return $roomAllocation;
        });

        return RoomAllocationResource::make($allocation->load(['student', 'roomBed.room']));
    }

    public function destroy(RoomAllocation $roomAllocation): JsonResponse
    {
        $this->authorize('delete', $roomAllocation);

        $this->db->transaction(function () use ($roomAllocation): void {
            $checkoutAt = now();
            $roomAllocation->forceFill([
                'is_active' => false,
                'effective_to' => $checkoutAt,
            ])->save();

            $roomAllocation->roomBed->forceFill([
                'status' => 'available',
                'released_at' => $checkoutAt,
            ])->save();
        });

        return response()->json(status: Response::HTTP_NO_CONTENT);
    }

    private function ensureBedIsAllocatable(RoomBed $bed, Carbon $effectiveFrom): void
    {
        if ($bed->status === 'blocked') {
            $this->throwValidationError('bed', 'Bed is blocked.');
        }

        if ($bed->status === 'occupied') {
            $this->throwValidationError('bed', 'Bed is already occupied.');
        }

        $isBlocked = $bed->blockedPeriods
            ->filter(fn ($blocked) => $blocked->effective_from <= $effectiveFrom && (! $blocked->effective_to || $blocked->effective_to >= $effectiveFrom))
            ->isNotEmpty();

        if ($isBlocked) {
            $this->throwValidationError('bed', 'Bed is blocked for the selected period.');
        }
    }

    private function throwValidationError(string $field, string $message): void
    {
        throw new HttpResponseException(response()->json([
            'type' => 'https://map-hms.dev/errors/validation',
            'title' => 'Validation Error',
            'status' => Response::HTTP_UNPROCESSABLE_ENTITY,
            'detail' => $message,
            'errors' => [
                $field => [$message],
            ],
        ], Response::HTTP_UNPROCESSABLE_ENTITY));
    }
}
