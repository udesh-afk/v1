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
        if (!Schema::hasTable('attendance_sessions')) {
            Schema::create('attendance_sessions', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('tenant_id')->index();
                $table->unsignedBigInteger('campus_id')->nullable()->index(); // Legacy support
                $table->unsignedBigInteger('hostel_id')->index();
                $table->string('name')->nullable(); // Legacy support
                $table->string('kind')->nullable(); // Legacy support
                $table->date('session_date')->nullable()->index(); // V2 field
                $table->timestampTz('scheduled_at')->nullable();
                $table->json('metadata')->nullable(); // {window:{start,end}, ...}
                $table->enum('status', ['scheduled','active','closed','open','Open'])->default('scheduled')->index(); // Added 'open' and 'Open' for legacy
                $table->timestamps();
                $table->unique(['hostel_id','session_date']); // V2 constraint
            });
        } else {
            // Table exists, check if we need to add legacy columns
            if (!Schema::hasColumn('attendance_sessions', 'campus_id')) {
                Schema::table('attendance_sessions', function (Blueprint $table) {
                    $table->unsignedBigInteger('campus_id')->nullable()->index()->after('tenant_id');
                });
            }
            if (!Schema::hasColumn('attendance_sessions', 'name')) {
                Schema::table('attendance_sessions', function (Blueprint $table) {
                    $table->string('name')->nullable()->after('hostel_id');
                });
            }
            if (!Schema::hasColumn('attendance_sessions', 'kind')) {
                Schema::table('attendance_sessions', function (Blueprint $table) {
                    $table->string('kind')->nullable()->after('name');
                });
            }
            if (!Schema::hasColumn('attendance_sessions', 'session_date')) {
                Schema::table('attendance_sessions', function (Blueprint $table) {
                    $table->date('session_date')->nullable()->index()->after('kind');
                });
            }
            // Update status enum to include 'open' for legacy
            if (Schema::hasColumn('attendance_sessions', 'status')) {
                // SQLite doesn't support ALTER COLUMN, so we'll handle this in the model
            }
        }
        
        if (!Schema::hasColumn('attendance_logs','session_id')) {
            Schema::table('attendance_logs', function (Blueprint $table) {
                $table->unsignedBigInteger('session_id')->nullable()->index()->after('id');
            });
        }
        
        // Helpful indexes for performance (only if they don't exist)
        if (Schema::hasColumn('attendance_logs', 'session_id')) {
            Schema::table('attendance_logs', function (Blueprint $table) {
                // Only add indexes if they don't exist
                $indexes = \DB::select("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='attendance_logs'");
                $indexNames = collect($indexes)->pluck('name')->toArray();
                
                if (!in_array('attendance_logs_session_id_room_id_index', $indexNames)) {
                    $table->index(['session_id','room_id']);
                }
                
                if (!in_array('attendance_logs_session_id_student_id_index', $indexNames)) {
                    $table->index(['session_id','student_id']);
                }
            });
        }
        
        // Add unique constraint to prevent duplicates (only if it doesn't exist)
        $indexes = \DB::select("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='attendance_logs'");
        $indexNames = collect($indexes)->pluck('name')->toArray();
        
        if (!in_array('attendance_logs_session_student_unique', $indexNames)) {
            Schema::table('attendance_logs', function (Blueprint $table) {
                $table->unique(['session_id','student_id'], 'attendance_logs_session_student_unique');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Keep additive tables; no destructive down in prod
    }
};
