<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            if (!Schema::hasColumn('payments', 'order_id')) {
                $table->string('order_id')->nullable()->after('reference');
            }
            if (!Schema::hasColumn('payments', 'payment_id')) {
                $table->string('payment_id')->nullable()->after('order_id');
            }
            if (!Schema::hasColumn('payments', 'gateway')) {
                $table->string('gateway')->default('razorpay')->after('payment_id');
            }
            if (!Schema::hasColumn('payments', 'webhook_signature')) {
                $table->text('webhook_signature')->nullable()->after('gateway');
            }
            if (!Schema::hasColumn('payments', 'status')) {
                $table->enum('status', ['pending', 'confirmed', 'failed', 'cancelled'])->default('pending')->after('webhook_signature');
            }
            if (!Schema::hasColumn('payments', 'external_reference')) {
                $table->string('external_reference')->nullable()->after('status');
            }
            
            // Add indexes
            if (!Schema::hasIndex('payments', 'payments_order_id_index')) {
                $table->index('order_id');
            }
            if (!Schema::hasIndex('payments', 'payments_external_reference_index')) {
                $table->index(['tenant_id', 'external_reference']);
            }
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex('payments_order_id_index');
            $table->dropIndex('payments_external_reference_index');
            $table->dropColumn([
                'order_id',
                'payment_id', 
                'gateway',
                'webhook_signature',
                'status',
                'external_reference'
            ]);
        });
    }
};



