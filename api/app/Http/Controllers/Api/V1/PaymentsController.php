<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Domain\Billing\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentsController extends Controller
{
    public function store(Request $r) {
        $data = $r->validate([
            'student_id'=>'required|exists:students,id',
            'amount_paise'=>'required|integer|min:100',
            'mode'=>'required|in:cash,upi,card,bank',
            'receipt_key'=>'nullable|string'
        ]);

        $p = Payment::create([
            'tenant_id'=>auth()->user()->tenant_id,
            'student_id'=>$data['student_id'],
            'reference'=>Str::upper(Str::random(10)),
            'amount_paise'=>$data['amount_paise'],
            'mode'=>$data['mode'],
            'status'=>'confirmed',
            'receipt_key'=>$data['receipt_key'] ?? null,
        ]);

        return response()->json($p->toArray(), 201);
    }

    public function index(Request $r) {
        $q = Payment::query()->where('tenant_id', auth()->user()->tenant_id);
        if ($r->filled('student_id')) $q->where('student_id', $r->integer('student_id'));
        return response()->json($q->latest()->limit(50)->get());
    }
}
