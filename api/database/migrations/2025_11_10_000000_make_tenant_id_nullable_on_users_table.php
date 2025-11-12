<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE users ALTER COLUMN tenant_id DROP NOT NULL');
    }

    public function down(): void
    {
        // This will fail if nullable tenant_id rows exist; ensure cleanup before migrating down.
        DB::statement('ALTER TABLE users ALTER COLUMN tenant_id SET NOT NULL');
    }
};






