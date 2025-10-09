<?php

namespace App\Http\Controllers\Api\V1;

use App\Domain\Billing\Models\Payment;
use App\Http\Controllers\Controller;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class PaymentsWebhookController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('payments_module'), Response::HTTP_NOT_FOUND);

        $payload = $request->all();
        $signature = $request->header('X-Razorpay-Signature');
        $event = $payload['event'] ?? null;
        $eventId = $payload['payload']['payment']['entity']['id'] ?? null;

        if (!$event || !$eventId) {
            return response()->json(['error' => 'Invalid webhook payload'], Response::HTTP_BAD_REQUEST);
        }

        // Check for duplicate webhook using event_id (idempotency)
        if (\App\Models\WebhookLog::eventExists($eventId)) {
            Log::info('Duplicate Razorpay webhook received, skipping', [
                'event' => $event,
                'event_id' => $eventId,
            ]);
            
            return response()->json(['status' => 'success', 'duplicate' => true]);
        }

        // Verify webhook signature
        $validSignature = $this->verifyWebhookSignature($payload, $signature);
        
        // Log webhook (even if signature is invalid for forensics)
        \App\Models\WebhookLog::logWebhook(
            source: 'razorpay',
            eventType: $event,
            eventId: $eventId,
            validSignature: $validSignature,
            payload: $payload
        );

        if (!$validSignature) {
            Log::warning('Invalid Razorpay webhook signature', [
                'event' => $event,
                'event_id' => $eventId,
            ]);
            
            return response()->json(['error' => 'Invalid signature'], Response::HTTP_UNAUTHORIZED);
        }

        $paymentData = $payload['payload']['payment']['entity'] ?? null;

        if (!$paymentData) {
            return response()->json(['error' => 'Invalid payment data'], Response::HTTP_BAD_REQUEST);
        }

        // Handle payment events
        switch ($event) {
            case 'payment.captured':
                $this->handlePaymentCaptured($paymentData);
                break;
            case 'payment.failed':
                $this->handlePaymentFailed($paymentData);
                break;
            default:
                Log::info('Unhandled Razorpay webhook event', ['event' => $event]);
        }

        return response()->json(['status' => 'success']);
    }

    private function verifyWebhookSignature(array $payload, string $signature): bool
    {
        $webhookSecret = config('services.razorpay.webhook_secret');
        
        if (!$webhookSecret) {
            // In development, skip signature verification
            return !app()->isProduction();
        }

        $expectedSignature = hash_hmac('sha256', json_encode($payload), $webhookSecret);
        
        return hash_equals($expectedSignature, $signature);
    }

    private function handlePaymentCaptured(array $paymentData): void
    {
        $paymentId = $paymentData['id'];
        $orderId = $paymentData['order_id'];

        $payment = Payment::where('order_id', $orderId)->first();
        
        if (!$payment) {
            Log::warning('Payment not found for captured webhook', [
                'payment_id' => $paymentId,
                'order_id' => $orderId,
            ]);
            return;
        }

        // Update payment status
        $payment->update([
            'payment_id' => $paymentId,
            'status' => 'confirmed',
            'webhook_signature' => json_encode($paymentData),
        ]);

        Log::info('Payment confirmed via webhook', [
            'payment_id' => $payment->id,
            'razorpay_payment_id' => $paymentId,
            'amount' => $payment->amount_paise,
        ]);
    }

    private function handlePaymentFailed(array $paymentData): void
    {
        $paymentId = $paymentData['id'];
        $orderId = $paymentData['order_id'];

        $payment = Payment::where('order_id', $orderId)->first();
        
        if (!$payment) {
            Log::warning('Payment not found for failed webhook', [
                'payment_id' => $paymentId,
                'order_id' => $orderId,
            ]);
            return;
        }

        // Update payment status
        $payment->update([
            'payment_id' => $paymentId,
            'status' => 'failed',
            'webhook_signature' => json_encode($paymentData),
        ]);

        Log::info('Payment failed via webhook', [
            'payment_id' => $payment->id,
            'razorpay_payment_id' => $paymentId,
            'error' => $paymentData['error_description'] ?? 'Unknown error',
        ]);
    }
}



