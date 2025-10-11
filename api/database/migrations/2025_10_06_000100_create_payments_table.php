<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('payments', function (Blueprint $t) {
            $t->id();
            $t->uuid('tenant_id')->index();
            $t->foreignId('student_id')->constrained()->cascadeOnDelete();
            $t->string('reference')->unique();
            $t->unsignedInteger('amount_paise');
            $t->enum('mode',['cash','upi','card','bank']);
            $t->enum('status',['pending','confirmed','failed'])->default('pending');
            $t->string('receipt_key')->nullable(); // S3 key
            $t->jsonb('meta')->nullable();
            $t->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('payments'); }
};
