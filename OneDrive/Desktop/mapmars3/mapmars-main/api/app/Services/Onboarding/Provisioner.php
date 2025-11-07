<?php

namespace App\Services\Onboarding;

use App\Models\OnboardingWizard;
use App\Models\Tenant;
use App\Models\Campus;
use App\Models\Hostel;
use App\Models\User;
use App\Support\Roles;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class Provisioner
{
    public function provision(OnboardingWizard $wizard): void
    {
        DB::transaction(function () use ($wizard) {
            $payload = $wizard->payload ?? [];
            
            // Ensure roles exist
            $this->ensureRolesExist();
            
            // Create tenant
            $tenant = $this->createTenant($payload['tenant'] ?? []);
            
            // Create campus
            $campus = $this->createCampus($tenant, $payload['campus'] ?? []);
            
            // Create hostel
            $hostel = $this->createHostel($tenant, $campus, $payload['hostel'] ?? []);
            
            // Provision staff
            $this->provisionStaff($tenant, $payload['staff'] ?? []);
            
            // Update wizard
            $wizard->update([
                'tenant_id' => $tenant->id,
                'status' => 'completed',
                'completed_at' => now(),
                'summary' => [
                    'tenant' => ['id' => $tenant->id, 'name' => $tenant->name],
                    'campus' => ['id' => $campus->id, 'name' => $campus->name],
                    'hostel' => ['id' => $hostel->id, 'name' => $hostel->name],
                ],
            ]);
        });
    }

    private function ensureRolesExist(): void
    {
        foreach (Roles::all() as $roleName) {
            Role::firstOrCreate([
                'name' => $roleName,
                'guard_name' => 'web'
            ]);
            Role::firstOrCreate([
                'name' => $roleName,
                'guard_name' => 'sanctum'
            ]);
        }
    }

    private function createTenant(array $data): Tenant
    {
        return Tenant::create([
            'name' => $data['name'] ?? 'New Tenant',
            'code' => $data['code'] ?? Str::upper(Str::random(6)),
        ]);
    }

    private function createCampus(Tenant $tenant, array $data): Campus
    {
        return Campus::create([
            'tenant_id' => $tenant->id,
            'name' => $data['name'] ?? 'Main Campus',
            'code' => $data['code'] ?? 'MAIN',
            'address' => $data['address'] ?? null,
        ]);
    }

    private function createHostel(Tenant $tenant, Campus $campus, array $data): Hostel
    {
        return Hostel::create([
            'tenant_id' => $tenant->id,
            'campus_id' => $campus->id,
            'name' => $data['name'] ?? 'Primary Hostel',
            'code' => $data['code'] ?? 'HSTL-1',
            'gender_mode' => $data['gender_mode'] ?? 'mixed',
            'curfew_time' => $data['curfew_time'] ?? '22:00',
        ]);
    }

    private function provisionStaff(Tenant $tenant, array $staff): void
    {
        foreach ($staff as $item) {
            // Generate a phone number if not provided
            $phone = $item['phone'] ?? '+91987654' . rand(1000, 9999);
            
            $user = User::firstOrCreate(
                ['email' => $item['email']],
                [
                    'tenant_id' => $tenant->id,
                    'name' => $item['name'],
                    'kind' => 'staff',
                    'password' => bcrypt($item['password'] ?? Str::random(16)),
                    'role_hint' => $item['role'] ?? null,
                    'phone' => $phone,
                ]
            );
            
            // Assign role
            $user->syncRoles([$item['role']]);
            
            // Assign hostels if specified
            if (!empty($item['hostel_ids'])) {
                $assignments = [];
                foreach ($item['hostel_ids'] as $hostelId) {
                    $assignments[$hostelId] = [
                        'tenant_id' => $tenant->id,
                        'assigned_at' => now(),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
                $user->staffHostels()->syncWithoutDetaching($assignments);
            }
        }
    }
}
