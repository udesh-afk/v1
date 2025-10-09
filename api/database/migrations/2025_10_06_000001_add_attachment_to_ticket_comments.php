<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('ticket_comments', function (Blueprint $t) {
            $t->string('attachment_key')->nullable()->index();
            $t->string('attachment_mime', 100)->nullable();
            $t->unsignedInteger('attachment_size')->nullable();
            $t->boolean('attachment_safe')->nullable(); // set true after AV scan (optional)
        });
    }
    public function down(): void {
        Schema::table('ticket_comments', function (Blueprint $t) {
            $t->dropColumn(['attachment_key','attachment_mime','attachment_size','attachment_safe']);
        });
    }
};
