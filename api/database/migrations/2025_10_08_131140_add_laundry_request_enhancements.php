<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('laundry_requests', function (Blueprint $table) {
            $table->decimal('weight_kg', 5, 2)->nullable()->after('bag_count');
            $table->text('manual_verify_notes')->nullable()->after('delivery_notes');
            $table->enum('payment_status', ['pending', 'completed', 'failed'])->nullable()->after('manual_verify_notes');
            $table->decimal('payment_amount', 10, 2)->nullable()->after('payment_status');
            $table->string('payment_method')->nullable()->after('payment_amount');
            $table->string('payment_reference')->nullable()->after('payment_method');

            $table->index(['payment_status']);
            $table->index(['tenant_id', 'payment_status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('laundry_requests', function (Blueprint $table) {
            $table->dropColumn([
                'weight_kg',
                'manual_verify_notes',
                'payment_status',
                'payment_amount',
                'payment_method',
                'payment_reference',
            ]);
        });
    }
};
