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
        Schema::table('gate_entries', function (Blueprint $table) {
            // Add fields for Gate MVP
            $table->unsignedBigInteger('outpass_id')->nullable()->after('student_id');
            $table->enum('direction', ['out', 'in'])->nullable()->after('event');
            $table->enum('method', ['qr', 'otp', 'manual'])->nullable()->after('direction');
            $table->boolean('verified')->default(true)->after('method');
            $table->timestamp('verified_at')->nullable()->after('verified');
            $table->unsignedBigInteger('guard_user_id')->nullable()->after('guard_id');
            $table->text('note')->nullable()->after('notes');
            $table->unsignedSmallInteger('late_minutes')->default(0)->after('note');

            // Foreign key
            $table->foreign('outpass_id')->references('id')->on('out_passes')->onDelete('set null');
            $table->foreign('guard_user_id')->references('id')->on('users')->onDelete('set null');

            // Index
            $table->index(['tenant_id', 'student_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('gate_entries', function (Blueprint $table) {
            $table->dropForeign(['outpass_id']);
            $table->dropForeign(['guard_user_id']);
            $table->dropIndex(['tenant_id', 'student_id', 'created_at']);
            
            $table->dropColumn([
                'outpass_id',
                'direction',
                'method',
                'verified',
                'verified_at',
                'guard_user_id',
                'note',
                'late_minutes',
            ]);
        });
    }
};