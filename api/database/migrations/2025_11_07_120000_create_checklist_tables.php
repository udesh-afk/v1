<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('checklist_templates')) {
            Schema::create('checklist_templates', function (Blueprint $table): void {
                $table->id();
                $table->string('tenant_id');
                $table->string('role');
                $table->string('title');
                $table->jsonb('tasks');
                $table->boolean('active')->default(true);
                $table->foreignId('created_by_user_id')->constrained('users')->cascadeOnDelete();
                $table->timestamps();

                $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
                $table->index(['tenant_id', 'role', 'active'], 'checklist_templates_tenant_role_active_idx');
            });
        }

        if (! Schema::hasTable('checklist_instances')) {
            Schema::create('checklist_instances', function (Blueprint $table): void {
                $table->id();
                $table->string('tenant_id');
                $table->foreignId('template_id')->constrained('checklist_templates')->cascadeOnDelete();
                $table->date('date');
                $table->string('shift')->default('Daily');
                $table->string('role');
                $table->foreignId('assignee_user_id')->constrained('users')->cascadeOnDelete();
                $table->string('status')->default('Pending');
                $table->string('review_status')->default('Pending');
                $table->unsignedInteger('total_tasks');
                $table->unsignedInteger('completed_tasks')->default(0);
                $table->timestamp('submitted_at')->nullable();
                $table->foreignId('manager_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->text('manager_note')->nullable();
                $table->timestamp('reviewed_at')->nullable();
                $table->timestamps();

                $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
                $table->index(['tenant_id', 'template_id'], 'checklist_instances_tenant_template_idx');
                $table->unique(['tenant_id', 'template_id', 'date', 'shift', 'assignee_user_id'], 'checklists_unique_instance');
            });
        }

        if (! Schema::hasTable('checklist_items')) {
            Schema::create('checklist_items', function (Blueprint $table): void {
                $table->id();
                $table->string('tenant_id');
                $table->foreignId('instance_id')->constrained('checklist_instances')->cascadeOnDelete();
                $table->string('code');
                $table->string('label');
                $table->string('state')->default('Pending');
                $table->text('comment')->nullable();
                $table->jsonb('photo_urls')->nullable();
                $table->timestamp('completed_at')->nullable();
                $table->timestamps();

                $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
                $table->unique(['instance_id', 'code'], 'checklist_items_instance_code_unique');
            });
        }

        if (! Schema::hasTable('checklist_job_events')) {
            Schema::create('checklist_job_events', function (Blueprint $table): void {
                $table->id();
                $table->string('tenant_id');
                $table->foreignId('instance_id')->constrained('checklist_instances')->cascadeOnDelete();
                $table->string('event_type');
                $table->string('phase')->nullable();
                $table->timestamps();

                $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
                $table->index('tenant_id', 'checklist_job_events_tenant_idx');
                $table->index('instance_id', 'checklist_job_events_instance_idx');
                $table->unique(['instance_id', 'event_type', 'phase'], 'uniq_checklist_job_event');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('checklist_job_events');
        Schema::dropIfExists('checklist_items');
        Schema::dropIfExists('checklist_instances');
        Schema::dropIfExists('checklist_templates');
    }
};







