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
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('hostel_id')->nullable()->constrained()->nullOnDelete();
            $table->string('map_student_id')->unique();
            $table->string('student_uid');
            $table->string('roll_no')->nullable();
            $table->string('program')->nullable();
            $table->unsignedTinyInteger('year_of_study')->nullable();
            $table->unsignedSmallInteger('admission_year')->nullable();
            $table->json('guardian')->nullable();
            $table->json('medical_notes')->nullable();
            $table->json('correspondence_address')->nullable();
            $table->timestamps();

            $table->unique(['tenant_id', 'student_uid']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
