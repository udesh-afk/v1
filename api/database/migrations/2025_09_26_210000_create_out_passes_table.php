<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('out_passes', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('hostel_id')->constrained()->cascadeOnDelete();
            $table->string('reason', 20);
            $table->boolean('overnight')->default(false);
            $table->string('status', 20)->default('pending');
            $table->timestamp('requested_at');
            $table->timestamp('decided_at')->nullable();
            $table->timestamp('valid_until');
            $table->text('note')->nullable();
            $table->string('idempotency_key')->nullable();
            $table->timestamps();

            $table->unique(['tenant_id', 'idempotency_key']);
            $table->index(['tenant_id', 'hostel_id', 'status', 'requested_at']);
            $table->index(['tenant_id', 'student_id', 'requested_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('out_passes');
    }
};
