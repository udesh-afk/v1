<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('rooms')) {
            Schema::table('rooms', function (Blueprint $table): void {
                if (! Schema::hasColumn('rooms', 'room_type')) {
                    $table->string('room_type', 32)->nullable()->after('capacity');
                    $table->index(['hostel_id', 'room_type']);
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('rooms')) {
            Schema::table('rooms', function (Blueprint $table): void {
                if (Schema::hasColumn('rooms', 'room_type')) {
                    $table->dropIndex(['hostel_id', 'room_type']);
                    $table->dropColumn('room_type');
                }
            });
        }
    }
};
