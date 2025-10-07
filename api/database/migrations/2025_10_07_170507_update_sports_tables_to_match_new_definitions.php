<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Recreate sports_events table with new columns
        Schema::dropIfExists('sports_events');
        Schema::create('sports_events', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('campus_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('hostel_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sport', 80);
            $table->string('name', 160);
            $table->text('description')->nullable();
            $table->timestamp('scheduled_at');
            $table->timestamp('end_time')->nullable();
            $table->timestamp('registration_deadline')->nullable();
            $table->text('requirements')->nullable();
            $table->string('venue', 160)->nullable();
            $table->enum('status', ['scheduled', 'ongoing', 'completed', 'cancelled'])->default('scheduled');
            $table->unsignedInteger('capacity')->default(0);
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'scheduled_at']);
            $table->index(['tenant_id', 'status']);
        });

        // Recreate sports_enrollments table with new columns
        Schema::dropIfExists('sports_enrollments');
        Schema::create('sports_enrollments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sports_event_id')->constrained('sports_events')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->enum('status', ['registered', 'waitlisted', 'attended', 'no_show', 'cancelled'])->default('registered');
            $table->timestamp('enrolled_at');
            $table->timestamp('attended_at')->nullable();
            $table->integer('waitlist_position')->nullable();
            $table->text('notes')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->unique(['sports_event_id', 'student_id']);
            $table->index(['tenant_id', 'status']);
        });

        // Recreate sports_equipment_loans table with new columns
        Schema::dropIfExists('sports_equipment_loans');
        Schema::create('sports_equipment_loans', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->string('item_name', 120);
            $table->text('item_description')->nullable();
            $table->integer('quantity')->default(1);
            $table->timestamp('checked_out_at');
            $table->timestamp('due_at')->nullable();
            $table->timestamp('returned_at')->nullable();
            $table->text('condition_notes')->nullable();
            $table->text('return_condition_notes')->nullable();
            $table->enum('status', ['checked_out', 'returned', 'overdue', 'lost', 'damaged'])->default('checked_out');
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'item_name']);
            $table->index(['tenant_id', 'returned_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sports_equipment_loans');
        Schema::dropIfExists('sports_enrollments');
        Schema::dropIfExists('sports_events');
    }
};