<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void {
        Schema::create('push_device_tokens', function (Blueprint $t) {
            $t->id();
            $t->uuid('tenant_id')->index();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('platform', 16)->index(); // ios|android|web
            $t->string('token', 256)->unique();
            $t->json('meta')->nullable();
            $t->timestamps();
        });
    }
    
    public function down(): void { 
        Schema::dropIfExists('push_device_tokens'); 
    }
};
