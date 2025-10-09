<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Domain\Billing\Models\Payment;
use App\Support\Feature;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class PaymentsController extends Controller
{
    public function createOrder(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('payments_module'), Response::HTTP_NOT_FOUND);

        $data = $request->validate([
            'student_id' => 'required|exists:students,id',
            'amount_paise' => 'required|integer|min:100',
            'mode' => 'required|in:upi,card,netbanking,wallet',
            'external_reference' => 'nullable|string|max:255',
        ]);

        $user = auth()->user();
        $idempotencyKey = $request->header('X-Idempotency-Key') ?: Str::uuid()->toString();
        $externalRef = $data['external_reference'] ?: $idempotencyKey;

        // Check for existing payment with same external reference
        $existingPayment = Payment::where('tenant_id', $user->tenant_id)
            ->where('external_reference', $externalRef)
            ->first();

        if ($existingPayment) {
            return response()->json([
                'data' => [
                    'order_id' => $existingPayment->order_id,
                    'status' => $existingPayment->status,
                    'amount_paise' => $existingPayment->amount_paise,
                ]
            ]);
        }

        // Create Razorpay order
        $orderData = $this->createRazorpayOrder($data, $user->tenant_id);

        $payment = Payment::create([
            'tenant_id' => $user->tenant_id,
            'student_id' => $data['student_id'],
            'reference' => Str::upper(Str::random(10)),
            'order_id' => $orderData['id'],
            'gateway' => 'razorpay',
            'amount_paise' => $data['amount_paise'],
            'mode' => $data['mode'],
            'status' => 'pending',
            'external_reference' => $externalRef,
        ]);

        return response()->json([
            'data' => [
                'order_id' => $orderData['id'],
                'status' => 'pending',
                'amount_paise' => $payment->amount_paise,
                'currency' => 'INR',
                'key' => config('services.razorpay.key'),
            ]
        ], Response::HTTP_CREATED);
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('payments_module'), Response::HTTP_NOT_FOUND);

        $data = $request->validate([
            'student_id' => 'required|exists:students,id',
            'amount_paise' => 'required|integer|min:100',
            'mode' => 'required|in:cash,upi,card,bank',
            'receipt_key' => 'nullable|string'
        ]);

        $payment = Payment::create([
            'tenant_id' => auth()->user()->tenant_id,
            'student_id' => $data['student_id'],
            'reference' => Str::upper(Str::random(10)),
            'amount_paise' => $data['amount_paise'],
            'mode' => $data['mode'],
            'status' => 'confirmed',
            'receipt_key' => $data['receipt_key'] ?? null,
        ]);

        return response()->json([
            'data' => $payment->toArray()
        ], Response::HTTP_CREATED);
    }

    public function index(Request $request): JsonResponse
    {
        abort_unless(Feature::isEnabled('payments_module'), Response::HTTP_NOT_FOUND);

        $query = Payment::query()->where('tenant_id', auth()->user()->tenant_id);
        
        if ($request->filled('student_id')) {
            $query->where('student_id', $request->integer('student_id'));
        }
        
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        $payments = $query->latest()->limit(50)->get();

        return response()->json([
            'data' => $payments
        ]);
    }

    private function createRazorpayOrder(array $data, int $tenantId): array
    {
        $razorpayKey = config('services.razorpay.key');
        $razorpaySecret = config('services.razorpay.secret');

        if (!$razorpayKey || !$razorpaySecret) {
            // Fallback for missing credentials - return mock order
            return [
                'id' => 'order_' . Str::random(14),
                'amount' => $data['amount_paise'],
                'currency' => 'INR',
                'status' => 'created',
            ];
        }

        // TODO: Implement actual Razorpay API call
        // For now, return a mock order structure
        return [
            'id' => 'order_' . Str::random(14),
            'amount' => $data['amount_paise'],
            'currency' => 'INR',
            'status' => 'created',
        ];
    }
}
