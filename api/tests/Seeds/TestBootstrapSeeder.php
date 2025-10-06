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
        
        // Create a test campus
        \App\Models\Campus::firstOrCreate(
            ['id' => 1],
            [
                'tenant_id' => 1,
                'name' => 'Test Campus',
                'code' => 'TC',
                'address' => 'Test Address',
            ]
        );
        
        // Create a test hostel
        \App\Models\Hostel::firstOrCreate(
            ['id' => 1],
            [
                'tenant_id' => 1,
                'campus_id' => 1,
                'name' => 'Test Hostel',
                'code' => 'TH',
                'gender_mode' => 'mixed',
                'curfew_time' => '22:00',
            ]
        );
    }
}
