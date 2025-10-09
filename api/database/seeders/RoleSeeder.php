<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use App\Models\User;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create roles
        $superAdminRole = Role::firstOrCreate(['name' => 'Super Admin']);
        $campusManagerRole = Role::firstOrCreate(['name' => 'Campus Manager']);
        $staffRole = Role::firstOrCreate(['name' => 'Staff']);
        $studentRole = Role::firstOrCreate(['name' => 'Student']);

        // Create permissions
        $permissions = [
            'view_any_tenant',
            'view_tenant',
            'create_tenant',
            'update_tenant',
            'delete_tenant',
            'view_any_campus',
            'view_campus',
            'create_campus',
            'update_campus',
            'delete_campus',
            'view_any_hostel',
            'view_hostel',
            'create_hostel',
            'update_hostel',
            'delete_hostel',
            'view_any_staff_user',
            'view_staff_user',
            'create_staff_user',
            'update_staff_user',
            'delete_staff_user',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Assign all permissions to Super Admin
        $superAdminRole->givePermissionTo(Permission::all());

        // Assign user to Super Admin role
        $user = User::where('email', 'super@demo.map.ac.in')->first();
        if ($user) {
            $user->assignRole('Super Admin');
        }
    }
}