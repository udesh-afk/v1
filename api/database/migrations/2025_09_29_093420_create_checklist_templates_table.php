<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('checklist_templates', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->string('role');
            $table->string('title', 120);
            $table->json('tasks');
            $table->boolean('active')->default(true);
            $table->foreignId('created_by_user_id')->constrained('users');
            $table->timestamps();

            $table->index(['tenant_id', 'role', 'active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('checklist_templates');
    }
};

