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
        // Visitor Pre-Registration by Students
        Schema::create('visitor_pre_registrations', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('hostel_id')->constrained('hostels')->onDelete('cascade');
            $table->foreignId('student_id')->constrained('students')->onDelete('cascade');
            $table->string('guest_name', 255);
            $table->string('guest_phone', 20);
            $table->string('person_to_meet', 255); // Defaults to student name
            $table->date('visiting_date')->nullable(); // Optional for same-day
            $table->enum('status', ['Pending', 'Approved', 'Denied', 'Expired'])->default('Pending');
            $table->timestamps();

            // Indexes
            $table->index(['tenant_id', 'hostel_id', 'visiting_date', 'status']);
            $table->index(['student_id', 'visiting_date']);
        });

        // Visitor Log by Guards
        Schema::create('visitor_logs', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('hostel_id')->constrained('hostels')->onDelete('cascade');
            $table->foreignId('pre_registration_id')->nullable()->constrained('visitor_pre_registrations')->onDelete('set null');
            $table->string('guest_name', 255);
            $table->string('guest_phone', 20);
            $table->enum('decision', ['Allowed', 'Denied']);
            $table->text('reason')->nullable(); // Reason for denial or notes
            $table->foreignId('guard_id')->constrained('users')->onDelete('cascade');
            $table->timestamp('occurred_at');
            $table->timestamps();

            // Indexes
            $table->index(['tenant_id', 'hostel_id', 'occurred_at']);
            $table->index(['guard_id', 'occurred_at']);
            $table->index('occurred_at'); // For date-based queries
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visitor_logs');
        Schema::dropIfExists('visitor_pre_registrations');
    }
};

