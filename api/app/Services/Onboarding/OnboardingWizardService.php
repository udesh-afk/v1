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

        // Handle both payload structures: new (with 'wizard' wrapper) and old (direct)
        $rawPayload = $wizard->payload ?? [];
        $payload = $rawPayload['wizard'] ?? $rawPayload;

        // Step 1: Create tenant (no database creation needed - using single shared database)
        $tenant = $this->createTenant($payload['tenant'] ?? []);
        
        // Step 2: Provision tenant data in central database
        // All data is in single shared database - no need to switch databases
        // Set tenant context for filesystem/queue/cache isolation
        try {
            tenancy()->initialize($tenant);
            
            // Set PostgreSQL session variable for RLS policies (required for background jobs)
            \App\Http\Middleware\SetPostgresSessionTenant::setTenantSessionVariable($tenant->id);
            
            $campus = $this->createCampus($tenant, $payload['campus'] ?? []);
            $hostel = $this->createHostel($tenant, $campus, $payload['hostel'] ?? []);

            // Provision staff using the new service
            if (! empty($payload['staff'])) {
                app(\App\Services\Provisioning\StaffProvisioner::class)
                    ->provision($tenant->id, $payload['staff']);
            }

            // Create default Rector and Campus Manager if not provided
            // Use phone numbers and names from wizard payload if available
            $rectorPhone = data_get($payload, 'tenant.rector_phone');
            $rectorName = data_get($payload, 'tenant.rector_name');
            $campusManagerPhone = data_get($payload, 'tenant.campus_manager_phone');
            $campusManagerName = data_get($payload, 'tenant.campus_manager_name');
            $this->createDefaultStaff($tenant, $campus, $hostel, $rectorPhone, $rectorName, $campusManagerPhone, $campusManagerName);

            // Create rooms based on hostel configuration
            $floors = data_get($payload, 'hostel_config.floors', []);
            foreach ($floors as $floor) {
                $floorCode = (string)($floor['number'] ?? '');
                $count = (int)($floor['rooms'] ?? 0);
                $roomType = $floor['room_type'] ?? null;

                for ($i = 1; $i <= $count; $i++) {
                    \App\Models\Room::query()->create([
                        'tenant_id' => $tenant->id, // Required for cross-tenant queries and ready checks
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
                // amenities are passed as keys (wifi, gym, etc), not IDs
                $ids = \App\Models\Amenity::query()->whereIn('key', $amenities)->pluck('id')->all();
                
                // DELETE: Scope by tenant_id via hostel relationship for RLS compliance
                \DB::table('hostel_amenities')
                    ->whereIn('hostel_id', function($query) use ($tenant) {
                        $query->select('id')
                              ->from('hostels')
                              ->where('tenant_id', $tenant->id);
                    })
                    ->where('hostel_id', $hostel->id)
                    ->delete();
                
                foreach ($ids as $aid) {
                    \DB::table('hostel_amenities')->insert([
                        'hostel_id' => $hostel->id,
                        'amenity_id' => $aid,
                        'tenant_id' => $tenant->id, // Required for RLS WITH CHECK
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            // Assign modules
            $modules = data_get($payload, 'hostel_config.modules', []);
            if (!empty($modules)) {
                // DELETE: Scope by tenant_id via hostel relationship for RLS compliance
                \DB::table('hostel_modules')
                    ->whereIn('hostel_id', function($query) use ($tenant) {
                        $query->select('id')
                              ->from('hostels')
                              ->where('tenant_id', $tenant->id);
                    })
                    ->where('hostel_id', $hostel->id)
                    ->delete();
                
                foreach ($modules as $mod) {
                    \DB::table('hostel_modules')->insert([
                        'hostel_id' => $hostel->id,
                        'module_key' => $mod,
                        'tenant_id' => $tenant->id, // Required for RLS WITH CHECK
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
            
            // Capture data for summary
            $campusId = $campus->id;
            $campusName = $campus->name;
            $campusCode = $campus->code;
            $hostelId = $hostel->id;
            $hostelName = $hostel->name;
            $hostelCode = $hostel->code;
            $roomsCreated = collect($floors)->sum('rooms');
            
        } catch (\Exception $e) {
            // Log error but don't fail silently
            Log::error('onboarding_wizard.provisioning_error', [
                'tenant_id' => $tenant->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            
            // Re-throw to ensure proper error handling
            throw $e;
        } finally {
            // Always cleanup tenant context to prevent CORS issues
            try {
                // Clear PostgreSQL session variable
                \App\Http\Middleware\SetPostgresSessionTenant::clearTenantSessionVariable();
            } catch (\Exception $e) {
                Log::warning('onboarding_wizard.cleanup_session_error', ['error' => $e->getMessage()]);
            }
            
            try {
                // End tenancy context
                tenancy()->end();
            } catch (\Exception $e) {
                Log::warning('onboarding_wizard.cleanup_tenancy_error', ['error' => $e->getMessage()]);
            }
        }
        
        // Step 4: Activate tenant - set status to 'active' after successful provisioning
        $tenant->update([
            'status' => 'active',
        ]);
        
        // Step 5: Update wizard status in central database (outside tenancy)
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
                    'tenant' => ['id' => $tenant->id, 'name' => $tenant->name, 'code' => $tenant->code],
                    'campus' => ['id' => $campusId, 'name' => $campusName, 'code' => $campusCode],
                    'hostel' => ['id' => $hostelId, 'name' => $hostelName, 'code' => $hostelCode],
                    'rooms_created' => $roomsCreated,
                    'amenities_count' => count($amenities),
                    'modules_count' => count($modules),
                    'staff_provisioned' => count($payload['staff'] ?? []),
                ],
            ])->save();

        return $wizard->fresh();
    }

    private function createTenant(array $data): Tenant
    {
        // Auto-generate code from name
        $name = $data['name'] ?? 'New Tenant';
        $code = $this->generateCodeFromName($name, 6);
        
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
                ],
            ],
        ]);
        
        // Create subdomain for tenant
        // Use mapservices.in for production, localhost for local
        $baseDomain = env('APP_ENV') === 'local' 
            ? 'localhost' 
            : 'mapservices.in';
        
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

    private function createDefaultStaff(Tenant $tenant, Campus $campus, Hostel $hostel, ?string $rectorPhone = null, ?string $rectorName = null, ?string $campusManagerPhone = null, ?string $campusManagerName = null): void
    {
        // Create Rector (college representative) - NO hostel assignment needed
        // Use phone number and name from wizard payload if provided
        if (! User::where('tenant_id', $tenant->id)
            ->whereHas('roles', fn ($q) => $q->where('name', 'Rector'))
            ->exists()) {
            $this->createCollegeRepresentative($tenant, 'Rector', $rectorPhone, $rectorName);
        }

        // Create College Management (college representative) - NO hostel assignment needed
        if (! User::where('tenant_id', $tenant->id)
            ->whereHas('roles', fn ($q) => $q->where('name', 'College Management'))
            ->exists()) {
            $this->createCollegeRepresentative($tenant, 'College Management', null, null);
        }

        // Campus Manager should be created via Staff Provisioner (MAP staff)
        // Only create default if not provided in staff payload
        // Check if staff provisioner already created a Campus Manager
        $hasCampusManager = User::where('tenant_id', $tenant->id)
            ->whereHas('roles', fn ($q) => $q->where('name', 'Campus Manager'))
            ->exists();
        
        if (!$hasCampusManager) {
            // Create default Campus Manager but flag as MAP staff
            // This will need to be assigned to a hostel via Staff Management later
            $this->createMapStaff($tenant, 'Campus Manager', $campusManagerPhone, $campusManagerName);
        }
    }

    /**
     * Create college representative (Rector or College Management)
     * These are NOT MAP staff and do NOT require hostel assignment
     */
    private function createCollegeRepresentative(Tenant $tenant, string $role, ?string $phone, ?string $name = null): User
    {
        $roleName = match ($role) {
            'Rector' => 'Rector',
            'CollegeMgmt', 'College Management' => 'College Management',
            default => Str::headline($role),
        };

        $user = $this->createUser($tenant, $roleName, $phone, $name);
        
        // Explicitly set is_map_staff = false for college representatives
        $user->update(['is_map_staff' => false]);
        
        return $user;
    }

    /**
     * Create MAP staff (Campus Manager, Warden, etc.)
     * These require hostel assignment via Staff Assignment Service
     */
    private function createMapStaff(Tenant $tenant, string $role, ?string $phone, ?string $name = null): User
    {
        $roleName = match ($role) {
            'CampusManager', 'Campus Manager' => 'Campus Manager',
            default => Str::headline($role),
        };

        $user = $this->createUser($tenant, $roleName, $phone, $name);
        
        // Explicitly set is_map_staff = true for MAP staff
        $user->update(['is_map_staff' => true]);
        
        return $user;
    }

    private function createUser(Tenant $tenant, string $role, ?string $phone, ?string $name = null): User
    {
        $roleName = match ($role) {
            'Rector' => 'Rector',
            'CampusManager', 'Campus Manager' => 'Campus Manager',
            'CollegeMgmt', 'College Management' => 'College Management',
            default => Str::headline($role),
        };

        Role::findOrCreate($roleName);

        // tenant_id is required for cross-tenant queries, policies, and ready checks
        // Use provided phone or generate a unique one if not provided
        // Wizard collects phones without +91 prefix, so add it if missing
        if ($phone) {
            // If phone doesn't start with +, assume it's a 10-digit Indian number and add +91
            if (!str_starts_with($phone, '+')) {
                $phone = '+91' . $phone;
            }
        } else {
            $phone = '+91' . str_pad((string) random_int(1000000000, 9999999999), 10, '0');
        }
        
        // Use provided name or generate one from role name
        $userName = $name ?? ($roleName.' '.Str::random(4));
        
        $user = User::query()->create([
            'tenant_id' => $tenant->id,
            'phone' => $phone,
            'name' => $userName,
            'kind' => Str::of($roleName)->replace(' ', '')->toString(),
            'email' => strtolower($roleName).'@'.$tenant->code.'.local',
            'password' => bcrypt(config('app.demo_password', Str::random(16))),
            'is_map_staff' => false, // Default to false, will be updated by createCollegeRepresentative or createMapStaff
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
