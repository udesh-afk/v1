<?php

namespace Tests\Feature\Payments;

use App\Domain\Billing\Models\Payment;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class RazorpayWebhookTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Student $student;
    private Payment $payment;

    protected function setUp(): void
    {
        parent::setUp();
        
        $tenant = Tenant::factory()->create();
        $this->user = User::factory()->create(['tenant_id' => $tenant->id]);
        $this->student = Student::factory()->create(['tenant_id' => $tenant->id]);
        
        $this->payment = Payment::factory()->create([
            'tenant_id' => $tenant->id,
            'student_id' => $this->student->id,
            'order_id' => 'order_test123',
            'status' => 'pending',
        ]);
        
        Config::set('features.payments_module', true);
    }

    public function test_handles_payment_captured_webhook()
    {
        $payload = [
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_test123',
                        'order_id' => 'order_test123',
                        'amount' => 10000,
                        'currency' => 'INR',
                        'status' => 'captured',
                    ]
                ]
            ]
        ];

        $response = $this->postJson('/api/v1/payments/webhooks/razorpay', $payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->payment->refresh();
        $this->assertEquals('confirmed', $this->payment->status);
        $this->assertEquals('pay_test123', $this->payment->payment_id);
    }

    public function test_handles_payment_failed_webhook()
    {
        $payload = [
            'event' => 'payment.failed',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_test123',
                        'order_id' => 'order_test123',
                        'amount' => 10000,
                        'currency' => 'INR',
                        'status' => 'failed',
                        'error_description' => 'Payment declined by bank',
                    ]
                ]
            ]
        ];

        $response = $this->postJson('/api/v1/payments/webhooks/razorpay', $payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->payment->refresh();
        $this->assertEquals('failed', $this->payment->status);
        $this->assertEquals('pay_test123', $this->payment->payment_id);
    }

    public function test_ignores_unknown_webhook_events()
    {
        $payload = [
            'event' => 'payment.authorized',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_test123',
                        'order_id' => 'order_test123',
                    ]
                ]
            ]
        ];

        $response = $this->postJson('/api/v1/payments/webhooks/razorpay', $payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        // Payment status should remain unchanged
        $this->payment->refresh();
        $this->assertEquals('pending', $this->payment->status);
    }

    public function test_returns_404_when_payments_module_disabled()
    {
        Config::set('features.payments_module', false);

        $payload = [
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_test123',
                        'order_id' => 'order_test123',
                    ]
                ]
            ]
        ];

        $response = $this->postJson('/api/v1/payments/webhooks/razorpay', $payload);

        $response->assertStatus(404);
    }

    public function test_handles_missing_payment_gracefully()
    {
        $payload = [
            'event' => 'payment.captured',
            'payload' => [
                'payment' => [
                    'entity' => [
                        'id' => 'pay_test123',
                        'order_id' => 'order_nonexistent',
                    ]
                ]
            ]
        ];

        $response = $this->postJson('/api/v1/payments/webhooks/razorpay', $payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        // No payment should be updated
        $this->payment->refresh();
        $this->assertEquals('pending', $this->payment->status);
    }
}



