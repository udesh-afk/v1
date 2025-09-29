<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('checklist_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignId('instance_id')->constrained('checklist_instances')->cascadeOnDelete();
            $table->string('code');
            $table->string('label');
            $table->string('state')->default('Pending');
            $table->text('comment')->nullable();
            $table->json('photo_urls')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['instance_id', 'code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('checklist_items');
    }
};

