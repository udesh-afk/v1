<?php

namespace App\Services\Onboarding;

use App\Models\Campus;
use App\Models\Hostel;
use App\Models\OnboardingWizard;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

class OnboardingWizardService
{
    public function start(array $data = []): OnboardingWizard
    {
        return DB::transaction(function () use ($data) {
            $wizard = OnboardingWizard::query()
                ->create([
                    'payload' => Arr::only($data, ['tenant', 'campus', 'hostel', 'staff']),
                    'ready_checks' => [
                        'rector_present' => false,
                        'campus_manager_present' => false,
                        'hostel_configured' => false,
                        'staff_provisioned' => false,
                    ],
                ]);

            Log::info('onboarding_wizard.started', [
                'wizard_id' => $wizard->id,
                'has_staff' => !empty($data['staff']),
                'staff_count' => count($data['staff'] ?? [])
            ]);

            return $wizard;
        });
    }

    public function provision(OnboardingWizard $wizard): OnboardingWizard
    {
        if ($wizard->status === 'completed') {
            return $wizard;
        }

        return DB::transaction(function () use ($wizard) {
            $payload = $wizard->payload ?? [];

            $tenant = $this->createTenant($payload['tenant'] ?? []);
            $campus = $this->createCampus($tenant, $payload['campus'] ?? []);
            $hostel = $this->createHostel($tenant, $campus, $payload['hostel'] ?? []);

            // Provision staff using the new service
            if (!empty($payload['staff'])) {
                app(\App\Services\Provisioning\StaffProvisioner::class)
                    ->provision($tenant->id, $payload['staff']);
            }

            // Create default Rector and Campus Manager if not provided
            $this->createDefaultStaff($tenant, $campus, $hostel);

            $wizard->forceFill([
                'tenant_id' => $tenant->id,
                'status' => 'completed',
                'completed_at' => now(),
                'ready_checks' => [
                    'rector_present' => true,
                    'campus_manager_present' => true,
                    'hostel_configured' => true,
                    'staff_provisioned' => true,
                ],
                'summary' => [
                    'tenant' => ['id' => $tenant->id, 'name' => $tenant->name],
                    'campus' => ['id' => $campus->id, 'name' => $campus->name],
                    'hostel' => ['id' => $hostel->id, 'name' => $hostel->name],
                ],
            ])->save();

            return $wizard->fresh();
        });
    }

    private function createTenant(array $data): Tenant
    {
        return Tenant::query()->create([
            'name' => $data['name'] ?? 'New Tenant',
            'code' => $data['code'] ?? Str::upper(Str::random(6)),
        ]);
    }

    private function createCampus(Tenant $tenant, array $data): Campus
    {
        return Campus::query()->create([
            'tenant_id' => $tenant->id,
            'name' => $data['name'] ?? 'Main Campus',
            'code' => $data['code'] ?? 'MAIN',
        ]);
    }

    private function createHostel(Tenant $tenant, Campus $campus, array $data): Hostel
    {
        return Hostel::query()->create([
            'tenant_id' => $tenant->id,
            'campus_id' => $campus->id,
            'name' => $data['name'] ?? 'Primary Hostel',
            'code' => $data['code'] ?? 'HSTL-1',
            'gender_mode' => $data['gender_mode'] ?? 'Coed',
            'curfew_time' => '22:00:00',
            'overnight_enabled' => false,
            'visiting_start' => '16:00:00',
            'visiting_end' => '19:00:00',
        ]);
    }

    private function provisionStaff(Tenant $tenant, array $data): void
    {
        $staff = data_get($data, 'staff', []);
        foreach ($staff as $item) {
            $user = User::firstOrCreate(
                ['email' => $item['email']],
                [
                    'tenant_id' => $tenant->id,
                    'name' => $item['name'],
                    'kind' => 'staff',
                    'password' => bcrypt($item['password'] ?? Str::random(16)),
                    'role_hint' => $item['role'] ?? null,
                    'phone' => $item['phone'] ?? null,
                ]
            );
            $user->syncRoles([$item['role']]);                // Spatie roles
            if (!empty($item['hostel_ids'])) {
                $user->staffHostels()->syncWithoutDetaching($item['hostel_ids']);
            }
        }
    }

    private function createDefaultStaff(Tenant $tenant, Campus $campus, Hostel $hostel): void
    {
        // Create default Rector if none exists
        if (!User::where('tenant_id', $tenant->id)->whereHas('roles', fn($q) => $q->where('name', 'Rector'))->exists()) {
            $this->createUser($tenant, 'Rector', null);
        }

        // Create default Campus Manager if none exists
        if (!User::where('tenant_id', $tenant->id)->whereHas('roles', fn($q) => $q->where('name', 'Campus Manager'))->exists()) {
            $this->createUser($tenant, 'Campus Manager', null);
        }
    }

    private function createUser(Tenant $tenant, string $role, ?string $phone): User
    {
        $roleName = match ($role) {
            'Rector' => 'Rector',
            'CampusManager' => 'Campus Manager',
            default => Str::headline($role),
        };

        Role::findOrCreate($roleName);

        $user = User::query()->create([
            'tenant_id' => $tenant->id,
            'phone' => $phone ?? Str::random(10),
            'name' => $roleName.' '.Str::random(4),
            'kind' => Str::of($roleName)->replace(' ', '')->toString(),
            'email' => strtolower($roleName).'@'.$tenant->code.'.local',
            'password' => bcrypt('password123'),
        ]);

        $user->assignRole((string) $roleName);

        return $user;
    }
}
