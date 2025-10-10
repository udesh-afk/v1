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

        return DB::transaction(function () use ($wizard) {
            $payload = $wizard->payload ?? [];

            $tenant = $this->createTenant($payload['tenant'] ?? []);
            $campus = $this->createCampus($tenant, $payload['campus'] ?? []);
            $hostel = $this->createHostel($tenant, $campus, $payload['hostel'] ?? []);

            // Provision staff using the new service
            if (! empty($payload['staff'])) {
                app(\App\Services\Provisioning\StaffProvisioner::class)
                    ->provision($tenant->id, $payload['staff']);
            }

            // Create default Rector and Campus Manager if not provided
            $this->createDefaultStaff($tenant, $campus, $hostel);

            // Create rooms based on hostel configuration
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

            // Assign amenities
            $amenities = data_get($payload, 'hostel_config.amenities', []);
            if (!empty($amenities)) {
                $ids = \App\Models\Amenity::query()->whereIn('key', $amenities)->pluck('id')->all();
                \DB::table('hostel_amenities')->where('hostel_id', $hostel->id)->delete();
                foreach ($ids as $aid) {
                    \DB::table('hostel_amenities')->insert([
                        'hostel_id' => $hostel->id,
                        'amenity_id' => $aid,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            // Assign modules
            $modules = data_get($payload, 'hostel_config.modules', []);
            if (!empty($modules)) {
                \DB::table('hostel_modules')->where('hostel_id', $hostel->id)->delete();
                foreach ($modules as $mod) {
                    \DB::table('hostel_modules')->insert([
                        'hostel_id' => $hostel->id,
                        'module_key' => $mod,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            $wizard->forceFill([
                'tenant_id' => $tenant->id,
                'status' => 'completed',
                'completed_at' => now(),
                'ready_checks' => [
                    'rector_present' => true,
                    'campus_manager_present' => true,
                    'hostel_configured' => true,
                    'staff_provisioned' => true,
                    'rooms_configured' => !empty($floors),
                    'amenities_assigned' => !empty($amenities),
                    'modules_assigned' => !empty($modules),
                ],
                'summary' => [
                    'tenant' => ['id' => $tenant->id, 'name' => $tenant->name],
                    'campus' => ['id' => $campus->id, 'name' => $campus->name],
                    'hostel' => ['id' => $hostel->id, 'name' => $hostel->name],
                    'rooms_created' => collect($floors)->sum('rooms'),
                    'amenities_count' => count($amenities),
                    'modules_count' => count($modules),
                ],
            ])->save();

            return $wizard->fresh();
        });
    }

    private function createTenant(array $data): Tenant
    {
        // Auto-generate code from name
        $name = $data['name'] ?? 'New Tenant';
        $code = $this->generateCodeFromName($name, 6);
        
        return Tenant::query()->create([
            'name' => $name,
            'code' => $code,
            'addon_security' => $data['addon_security'] ?? false,
            'addon_sports' => $data['addon_sports'] ?? false,
            'addon_laundry' => $data['addon_laundry'] ?? false,
            'settings' => [
                'branding' => [
                    'logo_path' => $data['logo'] ?? null,
                ],
                'contact' => [
                    'name' => $data['contact']['name'] ?? null,
                    'phone' => $data['contact']['phone'] ?? null,
                    'email' => $data['contact']['email'] ?? null,
                ],
                'address' => $data['address'] ?? [],
                'rector' => [
                    'name' => $data['rector_name'] ?? null,
                    'phone' => $data['rector_phone'] ?? null,
                ],
            ],
        ]);
    }

    private function createCampus(Tenant $tenant, array $data): Campus
    {
        // Auto-generate code from name
        $name = $data['name'] ?? 'Main Campus';
        $code = $this->generateCodeFromName($name, 6);
        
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
        
        return Hostel::query()->create([
            'tenant_id' => $tenant->id,
            'campus_id' => $campus->id,
            'name' => $name,
            'code' => $code,
            'gender_mode' => $data['gender_mode'] ?? 'Coed',
            'location' => $data['location'] ?? null,
            'address' => $data['address'] ?? null,
            'curfew_time' => '22:00:00',
            'overnight_enabled' => false,
            'visiting_start' => '16:00:00',
            'visiting_end' => '19:00:00',
        ]);
    }

    private function createDefaultStaff(Tenant $tenant, Campus $campus, Hostel $hostel): void
    {
        // Create default Rector if none exists
        if (! User::where('tenant_id', $tenant->id)->whereHas('roles', fn ($q) => $q->where('name', 'Rector'))->exists()) {
            $this->createUser($tenant, 'Rector', null);
        }

        // Create default Campus Manager if none exists
        if (! User::where('tenant_id', $tenant->id)->whereHas('roles', fn ($q) => $q->where('name', 'Campus Manager'))->exists()) {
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
            'password' => bcrypt(config('app.demo_password', Str::random(16))),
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
}
