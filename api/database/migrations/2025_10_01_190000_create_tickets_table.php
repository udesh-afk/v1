<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('hostel_id')->constrained()->onDelete('cascade');
            $table->enum('category', ['housekeeping', 'maintenance', 'security', 'laundry', 'other'])->default('other');
            $table->enum('priority', ['low', 'medium', 'high'])->default('medium');
            $table->enum('status', ['open', 'in_progress', 'on_hold', 'resolved', 'closed'])->default('open');
            $table->foreignId('reporter_student_id')->nullable()->constrained('students')->onDelete('set null');
            $table->foreignId('reporter_user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('assignee_user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->string('title', 160);
            $table->text('description');
            $table->jsonb('photos')->nullable();
            $table->datetime('sla_due_at')->nullable();
            $table->datetime('closed_at')->nullable();
            $table->foreignId('created_by_user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('updated_by_user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->softDeletes();

            // Composite indexes for performance
            $table->index(['tenant_id', 'hostel_id', 'status']);
            $table->index(['tenant_id', 'status', 'created_at']);
            $table->index(['tenant_id', 'assignee_user_id', 'status']);
            $table->index(['tenant_id', 'reporter_student_id']);
            $table->index(['tenant_id', 'reporter_user_id']);
            $table->index(['sla_due_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
