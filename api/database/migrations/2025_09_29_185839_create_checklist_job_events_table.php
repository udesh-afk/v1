<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('checklist_job_events', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->unsignedBigInteger('instance_id');
            $table->string('event_type'); // 'reminder' or 'escalation'
            $table->string('phase')->nullable(); // 'T-60' | 'T-15' | NULL (for escalation)
            $table->timestamps();

            $table->index('tenant_id');
            $table->index('instance_id');
            $table->unique(['instance_id', 'event_type', 'phase'], 'uniq_checklist_job_event');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('checklist_job_events');
    }
};
