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
            if (!Schema::hasColumn('laundry_requests', 'weight_kg')) {
                $table->decimal('weight_kg', 5, 2)->nullable()->after('bag_count');
            }
            if (!Schema::hasColumn('laundry_requests', 'manual_verify_notes')) {
                $table->text('manual_verify_notes')->nullable()->after('delivery_notes');
            }
            if (!Schema::hasColumn('laundry_requests', 'payment_status')) {
                $table->enum('payment_status', ['pending', 'completed', 'failed'])->nullable()->after('manual_verify_notes');
            }
            if (!Schema::hasColumn('laundry_requests', 'payment_amount')) {
                $table->decimal('payment_amount', 10, 2)->nullable()->after('payment_status');
            }
            if (!Schema::hasColumn('laundry_requests', 'payment_method')) {
                $table->string('payment_method')->nullable()->after('payment_amount');
            }
            if (!Schema::hasColumn('laundry_requests', 'payment_reference')) {
                $table->string('payment_reference')->nullable()->after('payment_method');
            }

            if (!Schema::hasIndex('laundry_requests', 'laundry_requests_payment_status_index')) {
                $table->index(['payment_status']);
            }
            if (!Schema::hasIndex('laundry_requests', 'laundry_requests_tenant_id_payment_status_index')) {
                $table->index(['tenant_id', 'payment_status']);
            }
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
