<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('out_passes', function (Blueprint $table): void {
            if (! Schema::hasColumn('out_passes', 'decision_by')) {
                $table->foreignId('decision_by')->nullable()->after('note')->constrained('users')->nullOnDelete();
            }

            if (! Schema::hasColumn('out_passes', 'decided_at')) {
                $table->timestamp('decided_at')->nullable()->after('decision_by');
            }
        });
    }

    public function down(): void
    {
        Schema::table('out_passes', function (Blueprint $table): void {
            if (Schema::hasColumn('out_passes', 'decision_by')) {
                $table->dropConstrainedForeignId('decision_by');
            }

            if (Schema::hasColumn('out_passes', 'decided_at')) {
                $table->dropColumn('decided_at');
            }
        });
    }
};
