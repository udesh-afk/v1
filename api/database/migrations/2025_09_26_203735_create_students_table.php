<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id'); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('hostel_id')->nullable()->constrained()->nullOnDelete();
            $table->string('map_student_id')->unique();
            $table->string('student_uid');
            $table->string('roll_no')->nullable();
            $table->string('program')->nullable();
            $table->unsignedTinyInteger('year_of_study')->nullable();
            $table->unsignedSmallInteger('admission_year')->nullable();
            $table->jsonb('guardian')->nullable();
            $table->jsonb('medical_notes')->nullable();
            $table->jsonb('correspondence_address')->nullable();
            $table->timestamps();

            $table->unique(['tenant_id', 'student_uid']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
