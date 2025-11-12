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
use App\Support\Roles;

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
                'has_staff' => ! empty($data['staff']),
                'staff_count' => count($data['staff'] ?? []),
            ]);

            return $wizard;
        });
    }

    public function provision(OnboardingWizard $wizard): OnboardingWizard
    {
        if ($wizard->status === 'completed') {
            return $wizard;
        }

        // Run synchronously for now to avoid worker issues
        return $this->provisionSync($wizard);
    }

    public function provisionSync(OnboardingWizard $wizard): OnboardingWizard
    {
        if ($wizard->status === 'completed') {
            return $wizard;
        }

        $rawPayload = $wizard->payload ?? [];
        $payload = $rawPayload['wizard'] ?? $rawPayload;

        $this->assertStaffRequirements($payload);

        $tenant = $this->createTenant($payload['tenant'] ?? []);

        try {
            // Skip tenancy/session init in queued job to avoid redeclare issues

            $campus = $this->createCampus($tenant, $payload['campus'] ?? []);
            $hostel = $this->createHostel($tenant, $campus, $payload['hostel'] ?? []);

            $staffEntries = collect($payload['staff'] ?? []);
            $existingStaff = $staffEntries
                ->filter(fn ($staff) => !empty($staff['user_id']))
                ->values();

            $newStaff = $staffEntries
                ->filter(fn ($staff) => empty($staff['user_id']) && Roles::isMapStaffRole($staff['role'] ?? ''))
                ->values()
                ->all();

            foreach ($existingStaff as $staff) {
                $this->attachExistingStaffToTenant($tenant, $staff);
            }

            if (!empty($newStaff)) {
                app(\App\Services\Provisioning\StaffProvisioner::class)
                    ->provision($tenant->id, $newStaff);
            }

            $this->ensureCollegeRepresentatives(
                $tenant,
                data_get($payload, 'tenant.rector_phone'),
                data_get($payload, 'tenant.rector_name'),
                data_get($payload, 'tenant.rector_email'),
                data_get($payload, 'tenant.college_mgmt_phone'),
                data_get($payload, 'tenant.college_mgmt_name'),
                data_get($payload, 'tenant.college_mgmt_email')
            );

            $this->assertTenantStaffRequirements($tenant->id);

            $floors = data_get($payload, 'hostel_config.floors', []);
            foreach ($floors as $floor) {
                $floorCode = (string)($floor['number'] ?? '');
                $count = (int)($floor['rooms'] ?? 0);
                $roomType = $floor['room_type'] ?? null;

                for ($i = 1; $i <= $count; $i++) {
                    \App\Models\Room::query()->create([
                        'tenant_id' => $tenant->id,
                        'campus_id' => $campus->id,
                        'hostel_id' => $hostel->id,
                        'block_code' => null,
                        'floor_code' => $floorCode,
                        'number' => $floorCode.'-'.str_pad((string)$i, 3, '0', STR_PAD_LEFT),
                        'capacity' => match ($roomType) {
                            'Single' => 1,
                            'Double' => 2,
                            default => 1,
                        },
                        'room_type' => $roomType,
                        'is_active' => true,
                    ]);
                }
            }

            $amenities = data_get($payload, 'hostel_config.amenities', []);
            if (!empty($amenities)) {
                $ids = \App\Models\Amenity::query()->whereIn('key', $amenities)->pluck('id')->all();
                \DB::table('hostel_amenities')
                    ->whereIn('hostel_id', function($query) use ($tenant) {
                        $query->select('id')->from('hostels')->where('tenant_id', $tenant->id);
                    })
                    ->where('hostel_id', $hostel->id)
                    ->delete();
                foreach ($ids as $aid) {
                    \DB::table('hostel_amenities')->insert([
                        'hostel_id' => $hostel->id,
                        'amenity_id' => $aid,
                        'tenant_id' => $tenant->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            $modules = data_get($payload, 'hostel_config.modules', []);
            if (!empty($modules)) {
                \DB::table('hostel_modules')
                    ->whereIn('hostel_id', function($query) use ($tenant) {
                        $query->select('id')->from('hostels')->where('tenant_id', $tenant->id);
                    })
                    ->where('hostel_id', $hostel->id)
                    ->delete();
                foreach ($modules as $mod) {
                    \DB::table('hostel_modules')->insert([
                        'hostel_id' => $hostel->id,
                        'module_key' => $mod,
                        'tenant_id' => $tenant->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            $campusId = $campus->id;
            $campusName = $campus->name;
            $campusCode = $campus->code;
            $hostelId = $hostel->id;
            $hostelName = $hostel->name;
            $hostelCode = $hostel->code;
            $roomsCreated = collect($floors)->sum('rooms');
        } finally {
            // No-op cleanup
        }

        $tenant->update(['status' => 'active']);

        $wizard->forceFill([
            'tenant_id' => $tenant->id,
            'status' => 'completed',
            'completed_at' => now(),
        ])->save();

        return $wizard->fresh();
    }

    private function createTenant(array $data): Tenant
    {
        // Auto-generate code from name and ensure uniqueness
        $name = $data['name'] ?? 'New Tenant';
        $baseCode = $this->generateCodeFromName($name, 6);
        $code = $baseCode;
        $suffix = 1;
        while (\App\Models\Tenant::query()->where('code', $code)->exists()) {
            $code = substr($baseCode, 0, 6 - strlen((string) $suffix)) . $suffix;
            $suffix++;
            if ($suffix > 99) {
                $code = $baseCode . '-' . uniqid();
                break;
            }
        }
        
        // Get subdomain from form or fallback to code (lowercase, alphanumeric with hyphens)
        $subdomain = $data['subdomain'] ?? strtolower(str_replace(' ', '-', preg_replace('/[^a-zA-Z0-9\s-]/', '', $code)));
        
        $tenant = Tenant::query()->create([
            'name' => $name,
            'code' => $code,
            'status' => 'provisioning', // Will be updated to 'active' after successful provisioning
            'subscription_plan' => 'Basic', // Default plan
            'subscription_starts_at' => now(),
            'subscription_ends_at' => now()->addYear(), // Default 1 year
            'payment_mode' => 'offline', // Offline sales model
            'settings' => [
                'branding' => [
                    'logo_path' => $data['logo'] ?? null,
                ],
                'rector' => [
                    'name' => $data['rector_name'] ?? null,
                    'phone' => $data['rector_phone'] ?? null,
                    'email' => $data['rector_email'] ?? null,
                ],
                'college_management' => [
                    'name' => $data['college_mgmt_name'] ?? null,
                    'phone' => $data['college_mgmt_phone'] ?? null,
                    'email' => $data['college_mgmt_email'] ?? null,
                ],
            ],
        ]);
        
        // Create tenant domain using doceframework.com
        // You can override with TENANT_BASE_DOMAIN in .env
        $baseDomain = env('TENANT_BASE_DOMAIN', 'doceframework.com');
        
        $domain = $subdomain . '.' . $baseDomain;
        
        // Check if domain already exists to prevent duplicate domain errors
        $existingDomain = \App\Models\Tenant::whereHas('domains', function($q) use ($domain) {
            $q->where('domain', $domain);
        })->first();
        
        if ($existingDomain) {
            Log::warning('onboarding_wizard.domain_exists', [
                'domain' => $domain,
                'existing_tenant' => $existingDomain->id,
            ]);
            // Append a number to make it unique
            $counter = 1;
            while ($existingDomain) {
                $domain = $subdomain . '-' . $counter . '.' . $baseDomain;
                $existingDomain = \App\Models\Tenant::whereHas('domains', function($q) use ($domain) {
                    $q->where('domain', $domain);
                })->first();
                $counter++;
            }
        }
        
        $tenant->domains()->create([
            'domain' => $domain,
        ]);
        
        Log::info('onboarding_wizard.tenant_created', [
            'tenant_id' => $tenant->id,
            'tenant_code' => $tenant->code,
            'subdomain' => $subdomain,
            'full_domain' => $domain,
        ]);
        
        return $tenant;
    }

    private function createCampus(Tenant $tenant, array $data): Campus
    {
        // Auto-generate code from name
        $name = $data['name'] ?? 'Main Campus';
        $code = $this->generateCodeFromName($name, 6);
        
        // tenant_id is required for cross-tenant queries and ready checks
        return Campus::query()->create([
            'tenant_id' => $tenant->id,
            'name' => $name,
            'code' => $code,
            'address' => $data['address'] ?? null,
        ]);
    }

    private function createHostel(Tenant $tenant, Campus $campus, array $data): Hostel
    {
        // Auto-generate code from name + sequence
        $name = $data['name'] ?? 'Primary Hostel';
        $words = preg_split('/\s+/', $name);
        $initials = '';
        
        foreach ($words as $word) {
            if (!empty($word)) {
                $initials .= strtoupper(substr($word, 0, 1));
            }
        }
        
        $code = (strlen($initials) > 0 ? substr($initials, 0, 3) : 'HST') . '-01';
        
        // Build address from individual fields
        $address = null;
        if (isset($data['address']) && is_array($data['address'])) {
            $address = [
                'street' => $data['address']['street'] ?? '',
                'city' => $data['address']['city'] ?? '',
                'state' => $data['address']['state'] ?? '',
                'pincode' => $data['address']['pincode'] ?? '',
                'country' => 'India', // Always India
            ];
        }
        
        // tenant_id is required for cross-tenant queries and ready checks
        return Hostel::query()->create([
            'tenant_id' => $tenant->id,
            'campus_id' => $campus->id,
            'name' => $name,
            'code' => $code,
            'gender_mode' => $data['gender_mode'] ?? 'Coed',
            'location' => $data['location'] ?? null,
            'address' => $address,
            'curfew_time' => '22:00:00',
            'overnight_enabled' => false,
            'visiting_start' => '16:00:00',
            'visiting_end' => '19:00:00',
        ]);
    }

    private function ensureCollegeRepresentatives(
        Tenant $tenant,
        ?string $rectorPhone = null,
        ?string $rectorName = null,
        ?string $rectorEmail = null,
        ?string $collegeMgmtPhone = null,
        ?string $collegeMgmtName = null,
        ?string $collegeMgmtEmail = null
    ): void
    {
        if (! User::where('tenant_id', $tenant->id)
            ->whereHas('roles', fn ($q) => $q->where('name', 'Rector'))
            ->exists()) {
            $this->createCollegeRepresentative($tenant, 'Rector', $rectorPhone, $rectorName, $rectorEmail);
        }

        if (! User::where('tenant_id', $tenant->id)
            ->whereHas('roles', fn ($q) => $q->where('name', 'College Management'))
            ->exists()) {
            $this->createCollegeRepresentative($tenant, 'College Management', $collegeMgmtPhone, $collegeMgmtName, $collegeMgmtEmail);
        }

        // Campus Manager must be provided explicitly via staff provisioning.
        if (! User::where('tenant_id', $tenant->id)
            ->whereHas('roles', fn ($q) => $q->where('name', 'Campus Manager'))
            ->exists()) {
            throw new \RuntimeException('Missing required staff role: Campus Manager');
        }
    }

    /**
     * Create college representative (Rector or College Management)
     * These are NOT MAP staff and do NOT require hostel assignment
     */
    private function createCollegeRepresentative(Tenant $tenant, string $role, ?string $phone, ?string $name = null, ?string $email = null): User
    {
        $roleName = match ($role) {
            'Rector' => 'Rector',
            'CollegeMgmt', 'College Management' => 'College Management',
            default => Str::headline($role),
        };

        $user = $this->createUser($tenant, $roleName, $phone, $name, $email);

        $user->update(['is_map_staff' => false]);

        return $user;
    }

    private function createUser(Tenant $tenant, string $role, ?string $phone, ?string $name = null, ?string $email = null): User
    {
        $roleName = match ($role) {
            'Rector' => 'Rector',
            'CampusManager', 'Campus Manager' => 'Campus Manager',
            'CollegeMgmt', 'College Management' => 'College Management',
            default => Str::headline($role),
        };

        Role::findOrCreate($roleName);

        if ($phone) {
            if (!str_starts_with($phone, '+')) {
                $phone = '+91' . $phone;
            }
        } else {
            $phone = '+91' . str_pad((string) random_int(1000000000, 9999999999), 10, '0');
        }

        $userName = $name ?? ($roleName.' '.Str::random(4));

        $userEmail = $email
            ? strtolower($email)
            : strtolower($roleName).'@'.$tenant->code.'.local';

        $user = User::query()->create([
            'tenant_id' => $tenant->id,
            'phone' => $phone,
            'name' => $userName,
            'kind' => Str::of($roleName)->replace(' ', '')->toString(),
            'email' => $userEmail,
            'password' => bcrypt(config('app.demo_password', Str::random(16))),
            'is_map_staff' => false,
        ]);

        $user->assignRole((string) $roleName);

        return $user;
    }

    private function generateCodeFromName(string $name, int $maxLength = 6): string
    {
        // Extract initials from multi-word names
        $words = preg_split('/\s+/', trim($name));
        $code = '';
        
        foreach ($words as $word) {
            if (!empty($word)) {
                $code .= strtoupper(substr($word, 0, 1));
            }
        }
        
        // If single word or too short, use first N characters
        if (strlen($code) < 3) {
            $code = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $name), 0, $maxLength));
        }
        
        return substr($code, 0, $maxLength);
    }

    private function assertStaffRequirements(array $payload): void
    {
        $service = app(StaffRequirementService::class);
        $staffPayload = $payload['staff'] ?? [];
        $missing = $service->missingFromPayload($staffPayload);

        if ($missing->isNotEmpty()) {
            throw new \RuntimeException('Please add staff for required roles: ' . $missing->implode(', '));
        }
    }

    private function assertTenantStaffRequirements(string|int $tenantId): void
    {
        $service = app(StaffRequirementService::class);
        $missing = $service->missingForTenant($tenantId);

        if ($missing->isNotEmpty()) {
            throw new \RuntimeException('Provisioning aborted. Missing staff after provisioning: ' . $missing->implode(', '));
        }
    }

    private function attachExistingStaffToTenant(Tenant $tenant, array $staff): void
    {
        $userId = $staff['user_id'] ?? null;
        if (!$userId) {
            return;
        }

        $role = $staff['role'] ?? null;
        if (!$role) {
            throw new \RuntimeException('Role missing for selected staff member.');
        }

        $user = User::find($userId);
        if (!$user) {
            throw new \RuntimeException("Selected staff member (ID: {$userId}) not found.");
        }

        $user->tenant_id = (string) $tenant->id;
        $user->is_map_staff = Roles::isMapStaffRole($role);
        $user->kind = $this->mapRoleToKind($role, $user->kind);
        $user->save();

        $user->syncRoles([$role]);

        Log::info('Attached existing staff to tenant via onboarding wizard', [
            'user_id' => $user->id,
            'tenant_id' => $tenant->id,
            'role' => $role,
        ]);
    }

    private function mapRoleToKind(string $role, ?string $fallback = null): string
    {
        return match ($role) {
            Roles::RECTOR => 'Rector',
            Roles::CAMPUS_MANAGER => 'CampusManager',
            Roles::WARDEN => 'Warden',
            Roles::GUARD => 'Guard',
            Roles::LAUNDRY_MANAGER => 'LaundryManager',
            Roles::SPORTS_MANAGER => 'SportsManager',
            Roles::HK_SUPERVISOR => 'HKSupervisor',
            Roles::RM_SUPERVISOR => 'RMSupervisor',
            Roles::COLLEGE_MANAGEMENT => 'CollegeManagement',
            default => $fallback ?? 'Staff',
        };
    }
}
