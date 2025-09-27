<?php

declare(strict_types=1);

use App\Models\LaundryRequest;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    config(['features.laundry_module' => true]);
    Role::findOrCreate('Campus Manager');
    Role::findOrCreate('Laundry Staff');
});

function actingAsLaundryManager(): array
{
    $tenant = Tenant::factory()->create();
    $user = User::factory()->campusManager()->create(['tenant_id' => $tenant->id]);
    $user->assignRole('Campus Manager');
    Sanctum::actingAs($user);

    return compact('tenant', 'user');
}

it('creates laundry request', function (): void {
    $context = actingAsLaundryManager();

    $student = Student::factory()->create(['tenant_id' => $context['tenant']->id]);

    $payload = [
        'student_id' => $student->id,
        'service_type' => 'wash_only',
        'bag_count' => 2,
    ];

    $response = $this->postJson('/api/v1/laundry/requests', $payload);

    $response->assertCreated();
    expect(LaundryRequest::query()->where('tenant_id', $context['tenant']->id)->count())->toBe(1);
});

it('updates laundry status', function (): void {
    $context = actingAsLaundryManager();

    $request = LaundryRequest::factory()->create(['tenant_id' => $context['tenant']->id]);

    $payload = [
        'status' => 'washing',
        'metadata' => ['operator' => 'StaffA'],
    ];

    $response = $this->postJson("/api/v1/laundry/requests/{$request->id}/status", $payload);

    $response->assertAccepted();
    expect($request->fresh()->status)->toBe('washing');
});

it('blocks laundry endpoints when feature disabled', function (): void {
    $context = actingAsLaundryManager();
    config(['features.laundry_module' => false]);

    $this->getJson('/api/v1/laundry/requests')->assertNotFound();

    $student = Student::factory()->create(['tenant_id' => $context['tenant']->id]);

    $this->postJson('/api/v1/laundry/requests', [
        'student_id' => $student->id,
        'service_type' => 'wash_only',
    ])->assertNotFound();
});
