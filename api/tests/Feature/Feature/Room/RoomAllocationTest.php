<?php

declare(strict_types=1);

use App\Models\Campus;
use App\Models\Hostel;
use App\Models\Room;
use App\Models\RoomAllocation;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

function roomAllocSetup(): array
{
    $tenant = Tenant::factory()->create();
    $campus = Campus::factory()->create(['tenant_id' => $tenant->id]);
    $hostel = Hostel::factory()->create(['tenant_id' => $tenant->id, 'campus_id' => $campus->id]);

    $manager = User::factory()->campusManager()->create(['tenant_id' => $tenant->id]);
    Role::findOrCreate('Campus Manager');
    $manager->assignRole('Campus Manager');

    Sanctum::actingAs($manager);

    return compact('tenant', 'campus', 'hostel', 'manager');
}

it('allocates bed to student and closes prior allocation', function (): void {
    $context = roomAllocSetup();

    $room = Room::factory()->create([
        'tenant_id' => $context['tenant']->id,
        'campus_id' => $context['campus']->id,
        'hostel_id' => $context['hostel']->id,
    ]);

    $bed = $room->beds()->create([
        'tenant_id' => $context['tenant']->id,
        'hostel_id' => $context['hostel']->id,
        'code' => 'A',
    ]);

    $student = Student::factory()->create([
        'tenant_id' => $context['tenant']->id,
    ]);

    $payload = [
        'student_id' => $student->id,
        'room_bed_id' => $bed->id,
        'effective_from' => now()->toISOString(),
    ];

    $response = $this->postJson('/api/v1/room-allocations', $payload);

    $response->assertCreated();

    $allocation = RoomAllocation::first();

    expect($allocation)->not()->toBeNull();
    expect($allocation->student_id)->toBe($student->id);
    expect($allocation->room_bed_id)->toBe($bed->id);
    expect($bed->fresh()->status)->toBe('occupied');
});

it('prevents allocating blocked bed', function (): void {
    $context = roomAllocSetup();

    $room = Room::factory()->create([
        'tenant_id' => $context['tenant']->id,
        'campus_id' => $context['campus']->id,
        'hostel_id' => $context['hostel']->id,
    ]);

    $bed = $room->beds()->create([
        'tenant_id' => $context['tenant']->id,
        'hostel_id' => $context['hostel']->id,
        'code' => 'A',
        'status' => 'blocked',
    ]);

    $student = Student::factory()->create(['tenant_id' => $context['tenant']->id]);

    $payload = [
        'student_id' => $student->id,
        'room_bed_id' => $bed->id,
        'effective_from' => now()->toISOString(),
    ];

    $this->postJson('/api/v1/room-allocations', $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('bed');
});

it('checks tenant isolation on allocations', function (): void {
    $context = roomAllocSetup();

    $otherTenant = Tenant::factory()->create();
    $otherCampus = Campus::factory()->create(['tenant_id' => $otherTenant->id]);
    $otherHostel = Hostel::factory()->create(['tenant_id' => $otherTenant->id, 'campus_id' => $otherCampus->id]);
    $otherRoom = Room::factory()->create([
        'tenant_id' => $otherTenant->id,
        'campus_id' => $otherCampus->id,
        'hostel_id' => $otherHostel->id,
    ]);
    $otherBed = $otherRoom->beds()->create([
        'tenant_id' => $otherTenant->id,
        'hostel_id' => $otherHostel->id,
        'code' => 'A',
    ]);
    $otherStudent = Student::factory()->create(['tenant_id' => $otherTenant->id]);

    $payload = [
        'student_id' => $otherStudent->id,
        'room_bed_id' => $otherBed->id,
        'effective_from' => now()->toISOString(),
    ];

    $this->postJson('/api/v1/room-allocations', $payload)->assertNotFound();
});

it('allows updating allocation to checkout', function (): void {
    $context = roomAllocSetup();

    $room = Room::factory()->create([
        'tenant_id' => $context['tenant']->id,
        'campus_id' => $context['campus']->id,
        'hostel_id' => $context['hostel']->id,
    ]);

    $bed = $room->beds()->create([
        'tenant_id' => $context['tenant']->id,
        'hostel_id' => $context['hostel']->id,
        'code' => 'A',
    ]);

    $student = Student::factory()->create(['tenant_id' => $context['tenant']->id]);

    $allocation = RoomAllocation::create([
        'tenant_id' => $context['tenant']->id,
        'student_id' => $student->id,
        'room_bed_id' => $bed->id,
        'hostel_id' => $context['hostel']->id,
        'effective_from' => now()->subDay(),
        'is_active' => true,
    ]);

    $payload = [
        'effective_to' => now()->toISOString(),
    ];

    $this->patchJson("/api/v1/room-allocations/{$allocation->id}", $payload)
        ->assertOk();

    expect($allocation->fresh()->is_active)->toBeFalse();
    expect($bed->fresh()->status)->toBe('available');
});

it('allows campus manager to delete allocation (checkout)', function (): void {
    $context = roomAllocSetup();

    $room = Room::factory()->create([
        'tenant_id' => $context['tenant']->id,
        'campus_id' => $context['campus']->id,
        'hostel_id' => $context['hostel']->id,
    ]);

    $bed = $room->beds()->create([
        'tenant_id' => $context['tenant']->id,
        'hostel_id' => $context['hostel']->id,
        'code' => 'A',
    ]);

    $student = Student::factory()->create(['tenant_id' => $context['tenant']->id]);

    $allocation = RoomAllocation::create([
        'tenant_id' => $context['tenant']->id,
        'student_id' => $student->id,
        'room_bed_id' => $bed->id,
        'hostel_id' => $context['hostel']->id,
        'effective_from' => now()->subDay(),
        'is_active' => true,
    ]);

    $this->deleteJson("/api/v1/room-allocations/{$allocation->id}")
        ->assertNoContent();

    expect($allocation->fresh()->is_active)->toBeFalse();
    expect($bed->fresh()->status)->toBe('available');
});
