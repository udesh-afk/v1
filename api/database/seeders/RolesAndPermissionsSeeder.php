<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'outpass.view',
            'outpass.decide',
            'tenant.manage',
            'campus.manage',
            'hostel.manage',
            'room.allocation.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        $superAdmin = Role::firstOrCreate(['name' => 'Super Admin']);
        $superAdmin->givePermissionTo(Permission::all());

        $rector = Role::firstOrCreate(['name' => 'Rector']);
        $rector->givePermissionTo(['outpass.view', 'outpass.decide', 'room.allocation.view']);

        $campusManager = Role::firstOrCreate(['name' => 'Campus Manager']);
        $campusManager->givePermissionTo(['outpass.view', 'campus.manage', 'hostel.manage', 'room.allocation.manage']);
    }
}
