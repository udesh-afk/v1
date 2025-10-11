<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // For SQLite, we need to recreate the tables since it doesn't support dropping columns
        // First, handle existing data by updating values
        DB::table('laundry_requests')->where('service_type', 'wash_and_fold')->update(['service_type' => 'wash_and_iron']);
        DB::table('laundry_requests')->where('status', 'queued')->update(['status' => 'pending']);

        // Recreate laundry_requests table with correct enum values and new columns
        Schema::dropIfExists('laundry_requests');
        Schema::create('laundry_requests', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('campus_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('hostel_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('laundry_cycle_id')->nullable()->constrained('laundry_cycles')->nullOnDelete();
            $table->enum('service_type', ['wash_only', 'wash_and_iron', 'dry_clean']);
            $table->enum('status', [
                'pending', 'scheduled', 'collected', 'washing', 'drying', 
                'ready', 'completed', 'delivered', 'cancelled', 'lost', 'damaged', 'failed'
            ])->default('pending');
            $table->unsignedTinyInteger('bag_count')->default(1);
            $table->timestamp('requested_at');
            $table->timestamp('ready_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('estimated_completion_at')->nullable();
            $table->timestamp('actual_completion_at')->nullable();
            $table->text('special_instructions')->nullable();
            $table->text('collection_notes')->nullable();
            $table->text('delivery_notes')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'status']);
            $table->index(['tenant_id', 'student_id']);
        });

        // Recreate laundry_cycles table with correct enum values and new columns
        // PostgreSQL: Use CASCADE to drop dependent foreign keys
        \DB::statement('DROP TABLE IF EXISTS laundry_cycles CASCADE');
        Schema::create('laundry_cycles', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('hostel_id')->nullable()->constrained()->nullOnDelete();
            $table->string('machine_label', 40);
            $table->enum('status', [
                'scheduled', 'in_progress', 'ready', 'completed', 'cancelled', 'failed'
            ])->default('scheduled');
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('estimated_completion_at')->nullable();
            $table->timestamp('actual_completion_at')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->text('cycle_notes')->nullable();
            $table->foreignId('operator_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['tenant_id', 'status']);
        });
    }

    public function down(): void
    {
        // Recreate original tables
        Schema::dropIfExists('laundry_requests');
        Schema::dropIfExists('laundry_cycles');

        Schema::create('laundry_cycles', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('hostel_id')->nullable()->constrained()->nullOnDelete();
            $table->string('machine_label', 40);
            $table->enum('status', ['scheduled', 'in_progress', 'completed'])->default('scheduled');
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'status']);
        });

        Schema::create('laundry_requests', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('campus_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('hostel_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('laundry_cycle_id')->nullable()->constrained('laundry_cycles')->nullOnDelete();
            $table->enum('service_type', ['wash_only', 'wash_and_fold', 'dry_clean']);
            $table->enum('status', ['queued', 'washing', 'drying', 'ready', 'completed', 'cancelled'])->default('queued');
            $table->unsignedTinyInteger('bag_count')->default(1);
            $table->timestamp('requested_at');
            $table->timestamp('ready_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('special_instructions')->nullable();
            $table->jsonb('metadata')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'status']);
            $table->index(['tenant_id', 'student_id']);
        });

        // Revert data changes
        DB::table('laundry_requests')->where('service_type', 'wash_and_iron')->update(['service_type' => 'wash_and_fold']);
        DB::table('laundry_requests')->where('status', 'pending')->update(['status' => 'queued']);
    }
};