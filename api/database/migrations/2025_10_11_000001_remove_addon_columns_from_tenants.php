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
        Schema::table('tenants', function (Blueprint $table) {
            // Remove addon columns - modules are now per-hostel only
            if (Schema::hasColumn('tenants', 'addon_security')) {
                $table->dropColumn('addon_security');
            }
            if (Schema::hasColumn('tenants', 'addon_sports')) {
                $table->dropColumn('addon_sports');
            }
            if (Schema::hasColumn('tenants', 'addon_laundry')) {
                $table->dropColumn('addon_laundry');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->boolean('addon_security')->default(false);
            $table->boolean('addon_sports')->default(false);
            $table->boolean('addon_laundry')->default(false);
        });
    }
};

