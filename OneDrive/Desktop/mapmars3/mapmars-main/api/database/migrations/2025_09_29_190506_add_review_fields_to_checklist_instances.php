<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('checklist_instances', function (Blueprint $table): void {
            $table->string('review_status', 16)->default('Pending')->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('checklist_instances', function (Blueprint $table): void {
            $table->dropColumn('review_status');
        });
    }
};
