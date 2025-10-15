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
        Schema::create('tickets', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('hostel_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('reporter_user_id')->nullable(); // Reference to central users table - no FK constraint
            $table->foreignId('reporter_student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('title');
            $table->text('description');
            $table->enum('category', ['maintenance', 'cleaning', 'security', 'electrical', 'plumbing', 'other'])->default('maintenance');
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');
            $table->enum('status', ['open', 'in_progress', 'resolved', 'closed'])->default('open');
            $table->unsignedBigInteger('assignee_user_id')->nullable(); // Reference to central users table - no FK constraint
            $table->timestamp('opened_at');
            $table->timestamp('resolved_at')->nullable();
            $table->text('resolution_notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['hostel_id', 'status']);
            $table->index(['category', 'status']);
            $table->index(['priority', 'status']);
            $table->index(['assignee_user_id', 'status']);
            $table->index(['opened_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};