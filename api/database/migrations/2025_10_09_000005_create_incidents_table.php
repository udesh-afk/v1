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
        Schema::create('incidents', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('hostel_id')->constrained('hostels')->onDelete('cascade');
            $table->enum('type', ['LateReturn', 'MissedAttendance', 'EmergencyExit', 'Security'])->default('Security');
            $table->foreignId('student_id')->nullable()->constrained('students')->onDelete('cascade');
            $table->text('note')->nullable();
            $table->enum('status', ['Open', 'Closed'])->default('Open');
            $table->foreignId('opened_by')->constrained('users')->onDelete('cascade');
            $table->timestamp('opened_at');
            $table->foreignId('closed_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('closed_at')->nullable();
            $table->text('closure_note')->nullable();
            $table->jsonb('metadata')->nullable(); // Additional context (e.g., gate_entry_id, attendance_session_id)
            $table->timestamps();

            // Indexes
            $table->index(['tenant_id', 'hostel_id', 'type', 'status', 'opened_at']);
            $table->index(['tenant_id', 'student_id', 'opened_at']);
            $table->index(['status', 'opened_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('incidents');
    }
};

