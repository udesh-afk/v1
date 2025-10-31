<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('onboarding_wizards', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id')->nullable(); // UUID from tenants table
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->string('status', 32)->default('draft');
            $table->jsonb('payload')->nullable();
            $table->jsonb('ready_checks')->nullable();
            $table->jsonb('summary')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('onboarding_wizards');
    }
};
