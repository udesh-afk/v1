<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('payments')) {
            return;
        }

        Schema::table('payments', function (Blueprint $table): void {
            if (! Schema::hasColumn('payments', 'order_id')) {
                $table->string('order_id')->nullable()->after('reference');
            }
            if (! Schema::hasColumn('payments', 'payment_id')) {
                $table->string('payment_id')->nullable()->after('order_id');
            }
            if (! Schema::hasColumn('payments', 'gateway')) {
                $table->string('gateway')->default('razorpay')->after('payment_id');
            }
            if (! Schema::hasColumn('payments', 'webhook_signature')) {
                $table->text('webhook_signature')->nullable()->after('gateway');
            }
            if (! Schema::hasColumn('payments', 'status')) {
                $table->enum('status', ['pending', 'confirmed', 'failed', 'cancelled'])->default('pending')->after('webhook_signature');
            }
            if (! Schema::hasColumn('payments', 'external_reference')) {
                $table->string('external_reference')->nullable()->after('status');
            }

            if (! Schema::hasIndex('payments', 'payments_order_id_index')) {
                $table->index('order_id');
            }
            if (! Schema::hasIndex('payments', 'payments_external_reference_index')) {
                $table->index(['tenant_id', 'external_reference']);
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('payments')) {
            return;
        }

        Schema::table('payments', function (Blueprint $table): void {
            if (Schema::hasIndex('payments', 'payments_order_id_index')) {
                $table->dropIndex('payments_order_id_index');
            }
            if (Schema::hasIndex('payments', 'payments_external_reference_index')) {
                $table->dropIndex('payments_external_reference_index');
            }

            $columns = array_filter([
                Schema::hasColumn('payments', 'order_id') ? 'order_id' : null,
                Schema::hasColumn('payments', 'payment_id') ? 'payment_id' : null,
                Schema::hasColumn('payments', 'gateway') ? 'gateway' : null,
                Schema::hasColumn('payments', 'webhook_signature') ? 'webhook_signature' : null,
                Schema::hasColumn('payments', 'status') ? 'status' : null,
                Schema::hasColumn('payments', 'external_reference') ? 'external_reference' : null,
            ]);

            if (! empty($columns)) {
                $table->dropColumn($columns);
            }
        });
    }
};



