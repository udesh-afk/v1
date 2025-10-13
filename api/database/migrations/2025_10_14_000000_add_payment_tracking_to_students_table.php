<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds simple payment tracking fields to students table.
     * This replaces the complex Razorpay integration with a simple boolean flag
     * and basic payment details for admission/entry purposes.
     */
    public function up(): void
    {
        // Add payment tracking fields to students table
        Schema::table('students', function (Blueprint $table): void {
            $table->boolean('hostel_fee_paid')->default(false)->after('admission_year');
            $table->string('payment_mode')->nullable()->after('hostel_fee_paid'); // cash|upi|card|bank|cheque
            $table->decimal('payment_amount', 10, 2)->nullable()->after('payment_mode');
            $table->date('payment_date')->nullable()->after('payment_amount');
            $table->string('payment_reference')->nullable()->after('payment_date'); // Receipt/Transaction no
            $table->text('payment_notes')->nullable()->after('payment_reference');
        });

        // Migrate existing confirmed payments to student records (if payments table exists)
        if (Schema::hasTable('payments')) {
            // For each student with a confirmed payment, mark them as paid
            // This preserves any historical payment data
            DB::statement("
                UPDATE students s
                SET 
                    hostel_fee_paid = true,
                    payment_mode = p.mode,
                    payment_amount = p.amount_paise / 100.0,
                    payment_date = p.created_at::date,
                    payment_reference = p.reference
                FROM payments p
                WHERE p.student_id = s.user_id
                  AND p.status = 'confirmed'
                  AND s.hostel_fee_paid = false
            ");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table): void {
            $table->dropColumn([
                'hostel_fee_paid',
                'payment_mode',
                'payment_amount',
                'payment_date',
                'payment_reference',
                'payment_notes',
            ]);
        });
    }
};

