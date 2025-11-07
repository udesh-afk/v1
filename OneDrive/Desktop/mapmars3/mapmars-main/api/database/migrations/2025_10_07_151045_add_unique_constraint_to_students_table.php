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
        Schema::table('students', function (Blueprint $table) {
            // Check if the unique constraint doesn't already exist
            $indexes = \DB::select("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='students'");
            $indexNames = collect($indexes)->pluck('name')->toArray();
            
            if (!in_array('students_tenant_map_student_id_unique', $indexNames)) {
                $table->unique(['tenant_id', 'map_student_id'], 'students_tenant_map_student_id_unique');
            }
        });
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