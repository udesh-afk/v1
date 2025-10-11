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
        Schema::create('gate_duty_handovers', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('hostel_id')->constrained()->cascadeOnDelete();
            $table->foreignId('guard_id')->constrained('users')->cascadeOnDelete(); // Guard is a user
            $table->timestamp('shift_start');
            $table->timestamp('shift_end');
            $table->text('notes')->nullable();
            $table->enum('status', ['active', 'completed'])->default('active');
            $table->integer('incidents_count')->default(0);
            $table->integer('entries_processed')->default(0);
            $table->text('issues_reported')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'hostel_id']);
            $table->index(['guard_id']);
            $table->index(['shift_start', 'shift_end']);
            $table->index(['status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gate_duty_handovers');
    }
};
