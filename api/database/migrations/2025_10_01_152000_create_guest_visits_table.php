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
        Schema::create('guest_visits', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->unsignedBigInteger('hostel_id');
            $table->unsignedBigInteger('student_id');
            $table->string('name', 120);
            $table->string('phone', 20);
            $table->string('whom_to_meet', 160);
            $table->date('visit_date');
            $table->enum('status', ['pre_registered', 'allowed', 'denied'])->default('pre_registered');
            $table->unsignedBigInteger('created_by_user_id');
            $table->unsignedBigInteger('allowed_by_user_id')->nullable();
            $table->unsignedBigInteger('denied_by_user_id')->nullable();
            $table->timestamp('allowed_at')->nullable();
            $table->timestamp('denied_at')->nullable();
            $table->timestamps();

            // Foreign keys
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreign('hostel_id')->references('id')->on('hostels')->onDelete('cascade');
            $table->foreign('student_id')->references('id')->on('students')->onDelete('cascade');
            $table->foreign('created_by_user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('allowed_by_user_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('denied_by_user_id')->references('id')->on('users')->onDelete('set null');

            // Indexes
            $table->index(['tenant_id', 'hostel_id', 'visit_date']);
            $table->index(['tenant_id', 'student_id', 'visit_date']);
            
            // Unique constraint to avoid duplicate registrations
            $table->unique(['tenant_id', 'hostel_id', 'student_id', 'visit_date', 'name', 'phone'], 'unique_guest_visit');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('guest_visits');
    }
};
