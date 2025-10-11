<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Only run if attendance_logs table exists
        if (!Schema::hasTable('attendance_logs')) {
            return;
        }
        
        // Ensure both session_id and attendance_session_id exist in attendance_logs
        Schema::table('attendance_logs', function (Blueprint $table) {
            if (!Schema::hasColumn('attendance_logs', 'session_id')) {
                $table->unsignedBigInteger('session_id')->nullable()->after('attendance_session_id');
            }
            
            // Add index for session_id
            if (!Schema::hasIndex('attendance_logs', 'attendance_logs_session_id_index')) {
                $table->index('session_id');
            }
        });

        // Backfill session_id from attendance_session_id where null
        DB::statement('
            UPDATE attendance_logs 
            SET session_id = attendance_session_id 
            WHERE session_id IS NULL AND attendance_session_id IS NOT NULL
        ');
    }

    public function down(): void
    {
        Schema::table('attendance_logs', function (Blueprint $table) {
            $table->dropIndex('attendance_logs_session_id_index');
            $table->dropColumn('session_id');
        });
    }
};



