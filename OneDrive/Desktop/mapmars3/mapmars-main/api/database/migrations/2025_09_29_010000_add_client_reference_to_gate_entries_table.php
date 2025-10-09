<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gate_entries', function (Blueprint $table): void {
            $table->string('client_reference', 64)->nullable()->after('metadata');
            $table->unique(['tenant_id', 'client_reference']);
        });
    }

    public function down(): void
    {
        Schema::table('gate_entries', function (Blueprint $table): void {
            $table->dropUnique(['gate_entries_tenant_id_client_reference_unique']);
            $table->dropColumn('client_reference');
        });
    }
};
