<?php

namespace Database\Factories;

use App\Models\Hostel;
use App\Models\Room;
use App\Models\RoomBed;
use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RoomBed>
 */
class RoomBedFactory extends Factory
{
    protected $model = RoomBed::class;

    public function definition(): array
    {
        $room = Room::factory()->create();

        return [
            'tenant_id' => $room->tenant_id,
            'room_id' => $room->id,
            'hostel_id' => $room->hostel_id,
            'code' => strtoupper($this->faker->lexify('B??')),
            'status' => 'available',
            'occupied_at' => null,
            'released_at' => null,
            'meta' => [],
        ];
    }
}
