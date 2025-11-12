<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Spatie\Permission\Models\Role;

class SuperAdminProvisioner
{
    public static function ensure(): void
    {
        $email = 'admin@mapservices.in';
        $password = 'Admin@123';
        $name = 'MAP Super Admin';
        $phone = '+910000000000';
        $roleName = 'Super Admin';

        try {
            $role = Role::firstOrCreate([
                'name' => $roleName,
                'guard_name' => 'web',
            ]);

            $user = User::firstOrCreate([
                'email' => $email,
            ], [
                'tenant_id' => null,
                'name' => $name,
                'phone' => $phone,
                'kind' => 'SuperAdmin',
                'password' => Hash::make($password),
                'is_active' => true,
            ]);

            if (!Hash::check($password, $user->password)) {
                $user->password = Hash::make($password);
                $user->save();
            }

            if (!$user->hasRole($roleName)) {
                $user->assignRole($role);
            }
        } catch (\Throwable $e) {
            Log::error('SUPER_ADMIN_PROVISION_FAILED', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }
}
