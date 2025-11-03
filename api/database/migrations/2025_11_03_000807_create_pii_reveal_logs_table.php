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
        // NOTE: This migration runs on TENANT databases
        // NO tenant_id column needed - each tenant has their own database!
        Schema::create('pii_reveal_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // Staff who revealed PII
            $table->foreignId('student_id')->constrained('students')->onDelete('cascade'); // Student whose PII was revealed
            $table->enum('pii_type', ['phone', 'guardian', 'medical']); // Type of PII revealed
            $table->string('ip_address', 45)->nullable(); // IP address of request
            $table->string('user_agent', 500)->nullable(); // User agent of request
            $table->timestamp('revealed_at'); // When PII was revealed
            $table->jsonb('metadata')->nullable(); // Additional context (step-up token info, etc.)
            $table->timestamps();

            // Indexes for audit queries
            $table->index(['user_id', 'revealed_at']);
            $table->index(['student_id', 'revealed_at']);
            $table->index(['pii_type', 'revealed_at']);
            $table->index('revealed_at'); // For retention queries
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pii_reveal_logs');
    }
};
