<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // NOTE: This migration runs on TENANT databases
        // NO tenant_id column needed - each tenant has own database!
        Schema::create('hostels', function (Blueprint $table): void {
            $table->id();
            // tenant_id removed - automatic isolation by database
$table->foreignId('campus_id')->constrained()->cascadeOnDelete();
            $table->string('code');
            $table->string('name');
            $table->string('gender_mode');
            $table->time('curfew_time');
            $table->boolean('overnight_enabled')->default(false);
            $table->time('visiting_start')->nullable();
            $table->time('visiting_end')->nullable();
            $table->jsonb('settings')->nullable();
            $table->timestamps();

            $table->unique('code'); // tenant_id removed from index
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hostels');
    }
};
