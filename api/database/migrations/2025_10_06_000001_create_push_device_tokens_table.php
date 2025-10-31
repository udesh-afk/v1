<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void {
        if (Schema::hasTable('push_device_tokens')) {
            // In case older envs already have it; be idempotent
            return;
        }

        Schema::create('push_device_tokens', function (Blueprint $t) {
            $t->id();
            $t->unsignedBigInteger('tenant_id')->index();
            $t->unsignedBigInteger('user_id')->index();
            $t->string('platform', 16)->index(); // ios|android|web
            $t->string('token', 512)->unique();
            $t->jsonb('meta')->nullable();
            $t->timestamps();
            $t->unique(['tenant_id','user_id','platform']);
        });
    }
    
    public function down(): void { 
        Schema::dropIfExists('push_device_tokens'); 
    }
};
