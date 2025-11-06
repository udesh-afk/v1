<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

/**
 * Add tenant_id column to hostel_amenities table
 * 
 * This migration adds tenant_id to hostel_amenities to comply with RLS policies.
 * The tenant_id is required for Row Level Security (RLS) WITH CHECK policies.
 * 
 * Backfills existing records by joining with hostels table.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('hostel_amenities', function (Blueprint $table) {
            if (!Schema::hasColumn('hostel_amenities', 'tenant_id')) {
                $table->string('tenant_id')->nullable()->after('id');
                $table->index('tenant_id');
            }
        });

        // Backfill existing records by joining with hostels table
        DB::statement("
            UPDATE hostel_amenities ha
            SET tenant_id = h.tenant_id
            FROM hostels h
            WHERE ha.hostel_id = h.id
            AND ha.tenant_id IS NULL
        ");
    }

    public function down(): void
    {
        Schema::table('hostel_amenities', function (Blueprint $table) {
            if (Schema::hasColumn('hostel_amenities', 'tenant_id')) {
                $table->dropIndex(['tenant_id']);
                $table->dropColumn('tenant_id');
            }
        });
    }
};

