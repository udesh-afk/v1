<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Tenant;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create a demo tenant first
        $tenant = Tenant::firstOrCreate(
            ['name' => 'Demo College'],
            [
                'code' => 'DEMO',
            ]
        );

        // Create super admin user
        User::firstOrCreate(
            ['email' => 'super@demo.map.ac.in'],
            [
                'name' => 'Super Admin',
                'password' => bcrypt('demo123'),
                'email_verified_at' => now(),
                'tenant_id' => $tenant->id,
                'phone' => '+919900000001',
                'kind' => 'SuperAdmin',
            ]
        );
    }
}