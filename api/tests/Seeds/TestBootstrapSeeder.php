<?php

namespace Tests\Seeds;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;

class TestBootstrapSeeder extends Seeder
{
    /**
     * Run the database seeds for test environment.
     * This ensures tests have the minimal required data without heavy demo seeding.
     */
    public function run(): void
    {
        // Seed roles and permissions (required for auth)
        Artisan::call('db:seed', ['--class' => 'RolesAndPermissionsSeeder']);
        
        // Create a minimal tenant for testing
        \App\Models\Tenant::firstOrCreate(
            ['id' => 1],
            [
                'name' => 'Test University',
                'code' => 'TU',
                'settings' => json_encode(['timezone' => 'Asia/Kolkata']),
            ]
        );
        
        // Note: Campus and Hostel models are tenant-specific
        // They should only be created in tenant databases, not central database
        // For tests, we'll skip creating these as they require tenant context
    }
}
