<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('checklist_instances', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('template_id')->constrained('checklist_templates')->cascadeOnDelete();
            $table->date('date');
            $table->string('shift')->default('Daily');
            $table->string('role');
            $table->foreignId('assignee_user_id')->constrained('users');
            $table->string('status')->default('Pending');
            $table->unsignedSmallInteger('total_tasks');
            $table->unsignedSmallInteger('completed_tasks')->default(0);
            $table->timestamp('submitted_at')->nullable();
            $table->foreignId('manager_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('manager_note')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'template_id']);
            $table->unique(['tenant_id', 'template_id', 'date', 'shift', 'assignee_user_id'], 'checklists_unique_instance');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('checklist_instances');
    }
};

