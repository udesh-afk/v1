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
        Schema::create('sports_blockouts', function (Blueprint $table) {
            $table->id();
            // Check if sports_facilities table exists, otherwise use facilities table
            $facilitiesTable = Schema::hasTable('sports_facilities') ? 'sports_facilities' : 'facilities';
            $table->foreignId('facility_id')->constrained($facilitiesTable)->onDelete('cascade');
            $table->timestamp('start_at'); // Start time of blockout
            $table->timestamp('end_at'); // End time of blockout
            $table->string('reason', 500)->nullable(); // Reason for blockout (maintenance, event, etc.)
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade'); // Sports Manager who created it
            $table->jsonb('metadata')->nullable(); // Additional context
            $table->timestamps();

            // Indexes
            $table->index(['facility_id', 'start_at', 'end_at']);
            $table->index(['start_at', 'end_at']); // For checking overlapping blockouts
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sports_blockouts');
    }
};
