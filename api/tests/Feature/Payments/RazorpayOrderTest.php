<?php

namespace Tests\Feature\Payments;

use App\Domain\Billing\Models\Payment;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class RazorpayOrderTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Student $student;

    protected function setUp(): void
    {
        parent::setUp();
        
        $tenant = Tenant::factory()->create();
        $this->user = User::factory()->create(['tenant_id' => $tenant->id]);
        $this->student = Student::factory()->create(['tenant_id' => $tenant->id]);
        
        Config::set('features.payments_module', true);
    }

    public function test_can_create_razorpay_order()
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/payments/orders', [
                'student_id' => $this->student->id,
                'amount_paise' => 10000,
                'mode' => 'upi',
                'external_reference' => 'test_ref_123',
            ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'data' => [
                    'order_id',
                    'status',
                    'amount_paise',
                    'currency',
                    'key',
                ]
            ]);

        $this->assertDatabaseHas('payments', [
            'tenant_id' => $this->user->tenant_id,
            'student_id' => $this->student->id,
            'amount_paise' => 10000,
            'status' => 'pending',
            'external_reference' => 'test_ref_123',
        ]);
    }

    public function test_order_creation_is_idempotent()
    {
        $idempotencyKey = 'test_idempotency_key';
        
        // First request
        $response1 = $this->actingAs($this->user)
            ->withHeaders(['X-Idempotency-Key' => $idempotencyKey])
            ->postJson('/api/v1/payments/orders', [
                'student_id' => $this->student->id,
                'amount_paise' => 10000,
                'mode' => 'upi',
            ]);

        // Second request with same idempotency key
        $response2 = $this->actingAs($this->user)
            ->withHeaders(['X-Idempotency-Key' => $idempotencyKey])
            ->postJson('/api/v1/payments/orders', [
                'student_id' => $this->student->id,
                'amount_paise' => 10000,
                'mode' => 'upi',
            ]);

        $response1->assertStatus(201);
        $response2->assertStatus(200);
        
        $this->assertEquals(
            $response1->json('data.order_id'),
            $response2->json('data.order_id')
        );

        // Should only have one payment record
        $this->assertEquals(1, Payment::count());
    }

    public function test_returns_404_when_payments_module_disabled()
    {
        Config::set('features.payments_module', false);

        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/payments/orders', [
                'student_id' => $this->student->id,
                'amount_paise' => 10000,
                'mode' => 'upi',
            ]);

        $response->assertStatus(404);
    }

    public function test_validates_required_fields()
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/payments/orders', [
                'amount_paise' => 10000,
                'mode' => 'upi',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['student_id']);
    }

    public function test_validates_minimum_amount()
    {
        $response = $this->actingAs($this->user)
            ->postJson('/api/v1/payments/orders', [
                'student_id' => $this->student->id,
                'amount_paise' => 50, // Below minimum
                'mode' => 'upi',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['amount_paise']);
    }
}



