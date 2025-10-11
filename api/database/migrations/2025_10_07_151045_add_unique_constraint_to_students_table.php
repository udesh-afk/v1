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
        // Add unique constraint on (tenant_id, map_student_id) to prevent duplicates
        // PostgreSQL: Use Schema::hasIndex() instead of sqlite_master
        if (!Schema::hasIndex('students', 'students_tenant_map_student_id_unique')) {
            Schema::table('students', function (Blueprint $table) {
                $table->unique(['tenant_id', 'map_student_id'], 'students_tenant_map_student_id_unique');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropUnique('students_tenant_map_student_id_unique');
        });
    }
};