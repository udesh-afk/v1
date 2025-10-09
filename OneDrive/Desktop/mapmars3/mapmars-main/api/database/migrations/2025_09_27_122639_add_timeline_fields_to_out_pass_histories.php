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
        Schema::table('out_pass_histories', function (Blueprint $table): void {
            if (! Schema::hasColumn('out_pass_histories', 'timeline_label')) {
                $table->string('timeline_label')->nullable()->after('note');
            }

            if (! Schema::hasColumn('out_pass_histories', 'timeline_description')) {
                $table->text('timeline_description')->nullable()->after('timeline_label');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('out_pass_histories', function (Blueprint $table): void {
            if (Schema::hasColumn('out_pass_histories', 'timeline_label')) {
                $table->dropColumn('timeline_label');
            }

            if (Schema::hasColumn('out_pass_histories', 'timeline_description')) {
                $table->dropColumn('timeline_description');
            }
        });
    }
};
