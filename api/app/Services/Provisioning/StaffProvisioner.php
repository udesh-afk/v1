<?php

namespace App\Services\Provisioning;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class StaffProvisioner
{
    public function provision(int $tenantId, array $staffData): void
    {
        foreach ($staffData as $staff) {
            $this->createStaffUser($tenantId, $staff);
        }
    }

    private function createStaffUser(int $tenantId, array $staff): User
    {
        $email = $staff['email'];
        $role = $staff['role'] ?? 'Staff';
        
        // Ensure role exists
        Role::findOrCreate($role);
        
        // Create or update user (idempotent by email)
        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'tenant_id' => $tenantId,
                'name' => $staff['name'] ?? $this->generateNameFromRole($role),
                'kind' => $this->mapRoleToKind($role),
                'password' => Hash::make($staff['password'] ?? Str::random(16)),
                'phone' => $staff['phone'] ?? '+1' . str_pad((string) rand(1000000000, 9999999999), 10, '0'),
                'email_verified_at' => now(),
            ]
        );

        // Sync roles
        $user->syncRoles([$role]);

        // Assign to hostels if specified
        if (!empty($staff['hostel_ids'])) {
            $user->staffHostels()->sync($staff['hostel_ids']);
        }

        return $user;
    }

    private function generateNameFromRole(string $role): string
    {
        return match ($role) {
            'Rector' => 'Rector ' . Str::random(4),
            'Campus Manager' => 'Campus Manager ' . Str::random(4),
            default => Str::headline($role) . ' ' . Str::random(4),
        };
    }

    private function mapRoleToKind(string $role): string
    {
        return match ($role) {
            'Rector' => 'Rector',
            'Campus Manager' => 'CampusManager',
            'Warden' => 'Warden',
            'Guard' => 'Guard',
            'Laundry Manager' => 'LaundryManager',
            'Sports Manager' => 'SportsManager',
            default => Str::of($role)->replace(' ', '')->toString(),
        };
    }
}



