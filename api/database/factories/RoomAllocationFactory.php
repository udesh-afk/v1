<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\RoomAllocation;
use App\Models\RoomBed;
use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RoomAllocation>
 */
class RoomAllocationFactory extends Factory
{
    protected $model = RoomAllocation::class;

    public function definition(): array
    {
        /** @var RoomBed $bed */
        $bed = RoomBed::factory()->create();

        $student = Student::factory()->create([
            'tenant_id' => $bed->tenant_id,
        ]);

        return [
            'tenant_id' => $bed->tenant_id,
            'student_id' => $student->id,
            'room_bed_id' => $bed->id,
            'hostel_id' => $bed->hostel_id,
            'effective_from' => now(),
            'is_active' => true,
            'note' => null,
        ];
    }
}
