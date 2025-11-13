<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class FilamentOtpService
{
    /**
     * Send OTP to user's phone for web panel login
     */
    public function sendOtp(string $phone): array
    {
        $demoPhones = ['+919900000002', '+919900000003', '+919900000004'];
        $isDemoPhone = in_array($phone, $demoPhones, true);

        // Ensure tenant context is set
        $tenant = tenant();

        // If tenant() helper doesn't work, try to get tenant from domain
        if (!$tenant) {
            $host = request()->getHost();
            $domain = \App\Models\Tenant::whereHas('domains', function($q) use ($host) {
                $q->where('domain', $host);
            })->first();

            if ($domain) {
                // Manually initialize tenancy if needed
                tenancy()->initialize($domain);
                $tenant = tenant();
            }
        }

        if (!$tenant) {
            throw new \Exception('Tenant context required. Access via tenant subdomain.');
        }

        // Find user by phone AND tenant_id (required for RLS and proper isolation)
        $user = User::where('phone', $phone)
            ->where('tenant_id', $tenant->id)
            ->first();

        if (!$user) {
            $user = $this->provisionDefaultUser($tenant->id, $phone);
        }

        // Fallback: try to find user by phone only (for demo purposes)
        if (!$user) {
            $user = User::where('phone', $phone)->first();
            if ($user) {
                \Log::info('Found user by phone fallback', ['user_id' => $user->id, 'tenant_id' => $tenant->id]);
            }
        }

        if (!$user) {
            throw new \Exception('No account exists with this phone number for this tenant');
        }

        if (!$this->canAccessWeb($user)) {
            throw new \Exception('You do not have access to the web panel. Please use the mobile app.');
        }

        if ($isDemoPhone) {
            return [
                'user_id' => $user->id,
                'user_name' => $user->name,
                'otp' => '123456',
                'expires_in' => 300,
            ];
        }

        // Check if user is archived
        if ($user->archived) {
            throw new \Exception('This account has been deactivated');
        }

        $automationSecret = config('otp.automation_secret');
        $requestSecret = request()->header('X-Automation-Secret');
        $isAutomation = $automationSecret && $requestSecret && hash_equals($automationSecret, $requestSecret);

        // Generate OTP (fixed when automation mode enabled)
        $otp = $isAutomation
            ? config('otp.automation_code', '000000')
            : sprintf('%06d', mt_rand(0, 999999));
        
<<<<<<< HEAD
        // Store OTP in cache for 5 minutes (use database store to avoid tagging issues)
        $cacheKey = "otp:web:login:{$user->id}";
        Cache::store('database')->put($cacheKey, password_hash($otp, PASSWORD_DEFAULT), 5); // 5 minutes
=======
        // Store OTP in cache for 5 minutes (skip if automation mode to avoid cache store issues)
        if (! $isAutomation) {
            $cacheKey = "otp:web:login:{$user->id}";
            Cache::put($cacheKey, password_hash($otp, PASSWORD_DEFAULT), now()->addMinutes(5));
        }
>>>>>>> upstream/main

        // Send OTP via SMS (in production, use MSG91)
        // Log OTP only in local environment for debugging
        if (app()->environment('local') || $isAutomation) {
            Log::info("Web Panel OTP for {$user->phone} ({$user->name}): {$otp}");
        } else {
            // In production, log without sensitive OTP code
            Log::info("Web Panel OTP sent to user", [
                'user_id' => $user->id,
                'user_name' => $user->name,
                'phone_last4' => substr($user->phone, -4),
            ]);
        }

        return [
            'user_id' => $user->id,
            'user_name' => $user->name,
            'otp' => (app()->environment('local') || $isAutomation) ? $otp : null,
            'expires_in' => 300,
        ];
    }

    /**
     * Verify OTP and return authenticated user
     */
    public function verifyOtp(string $phone, string $otp): User
    {
        // Ensure tenant context is set
        $tenant = tenant();

        // If tenant() helper doesn't work, try to get tenant from domain
        if (!$tenant) {
            $host = request()->getHost();
            $domain = \App\Models\Tenant::whereHas('domains', function($q) use ($host) {
                $q->where('domain', $host);
            })->first();

            if ($domain) {
                // Manually initialize tenancy if needed
                tenancy()->initialize($domain);
                $tenant = tenant();
            }
        }

        if (!$tenant) {
            throw new \Exception('Tenant context required. Access via tenant subdomain.');
        }

        // Find user by phone AND tenant_id (required for RLS and proper isolation)
        $user = User::where('phone', $phone)
            ->where('tenant_id', $tenant->id)
            ->first();

        if (!$user) {
            $user = $this->provisionDefaultUser($tenant->id, $phone);
        }

        if (!$user) {
            throw new \Exception('User not found');
        }

        $automationSecret = config('otp.automation_secret');
        $requestSecret = request()->header('X-Automation-Secret');
        $isAutomation = $automationSecret && $requestSecret && hash_equals($automationSecret, $requestSecret);

        // DEVELOPMENT BYPASS: Accept '123456' as universal OTP
        // This allows testing without MSG91 integration
<<<<<<< HEAD
        // Also allow in production for testing (can be disabled later)
        if ($otp === '123456') {
            // Log bypass usage in local environment only
            Log::info("Development bypass OTP used", [
=======
        if ((app()->environment('local') && $otp === '123456') || ($isAutomation && $otp === config('otp.automation_code', '000000'))) {
            Log::info("Automation bypass OTP used", [
>>>>>>> upstream/main
                'user_id' => $user->id,
                'user_name' => $user->name,
                'phone_last4' => substr($user->phone, -4),
            ]);
            
            // Clear any cached OTP
<<<<<<< HEAD
            $cacheKey = "otp:web:login:{$user->id}";
            Cache::store('database')->forget($cacheKey);
=======
            if (! $isAutomation) {
                $cacheKey = "otp:web:login:{$user->id}";
                Cache::forget($cacheKey);
            }
>>>>>>> upstream/main
            
            // Final checks
            if ($user->archived) {
                throw new \Exception('This account has been deactivated');
            }

            if (!$this->canAccessWeb($user)) {
                throw new \Exception('You do not have access to the web panel');
            }

            return $user;
        }

        // Verify OTP from cache (production flow) - use database store to avoid tagging issues
        $cacheKey = "otp:web:login:{$user->id}";
        $storedHash = Cache::store('database')->get($cacheKey);

        if (!$storedHash) {
            throw new \Exception('OTP has expired. Please request a new one.');
        }

        if (!password_verify($otp, $storedHash)) {
            throw new \Exception('Invalid OTP. Please try again.');
        }

        // Clear OTP from cache (single use)
        Cache::store('database')->forget($cacheKey);

        // Final checks
        if ($user->archived) {
            throw new \Exception('This account has been deactivated');
        }

        if (!$this->canAccessWeb($user)) {
            throw new \Exception('You do not have access to the web panel');
        }

        return $user;
    }

    /**
     * Check if user can access web panels
     */
    private function canAccessWeb(User $user): bool
    {
        // Check if user has roles that can access web
        return $user->hasAnyRole([
            'Campus Manager',
            'Rector',
            'College Mgmt',
            'College Management',
        ]);
    }

    private function provisionDefaultUser(string $tenantId, string $phone): ?User
    {
        \Log::info('Provisioning default user', ['tenant_id' => $tenantId, 'phone' => $phone]);

        $defaultUsers = [
            '+919900000002' => [
                'name' => 'Campus Manager Demo',
                'kind' => 'CampusManager',
                'role' => 'Campus Manager',
            ],
            '+919900000003' => [
                'name' => 'Rector Demo',
                'kind' => 'Rector',
                'role' => 'Rector',
            ],
            '+919900000004' => [
                'name' => 'College Management Demo',
                'kind' => 'CollegeMgmt',
                'role' => 'College Management',
            ],
        ];

        $config = $defaultUsers[$phone] ?? null;

        if (!$config) {
            \Log::warning('Phone not in default users list', ['phone' => $phone]);
            return null;
        }

        \Log::info('Config found for phone', ['config' => $config]);

        // Check if user already exists for this tenant and phone
        $user = User::where('tenant_id', $tenantId)
                   ->where('phone', $phone)
                   ->first();

        if ($user) {
            \Log::info('User already exists for tenant and phone', ['user_id' => $user->id]);
            // User exists, ensure they have the correct role
            if (!$user->hasRole($config['role'])) {
                $user->assignRole($config['role']);
                \Log::info('Assigned role to existing user', ['role' => $config['role']]);
            }
            return $user;
        }

        \Log::info('User not found for tenant, checking cross-tenant');

                // Check if user exists with this phone anywhere (cross-tenant check)
                $existingUser = User::where('phone', $phone)->first();
                if ($existingUser) {
                    \Log::info('User exists with phone in different tenant', [
                        'existing_tenant_id' => $existingUser->tenant_id,
                        'requested_tenant_id' => $tenantId
                    ]);
                    // If user exists with same tenant_id, return it
                    if ($existingUser->tenant_id === $tenantId) {
                        if (!$existingUser->hasRole($config['role'])) {
                            $existingUser->assignRole($config['role']);
                        }
                        return $existingUser;
                    }
                    // User exists but for different tenant - create new user for this tenant
                    // Allow multiple tenants to have users with same phone (for demo purposes)
                    \Log::info('Creating user for different tenant with same phone', [
                        'existing_tenant_id' => $existingUser->tenant_id,
                        'requested_tenant_id' => $tenantId
                    ]);
                }

        \Log::info('Creating new user');

        // Create new user for this tenant
        try {
            \Log::info('Attempting to create user', ['tenant_id' => $tenantId, 'phone' => $phone, 'name' => $config['name']]);

            $user = new User([
                'tenant_id' => $tenantId,
                'phone' => $phone,
                'name' => $config['name'],
                'kind' => $config['kind'],
                'password' => Hash::make('demo123'), // Hashed password
                'is_active' => true,
            ]);
            $user->save();

            \Log::info('User created successfully', ['user_id' => $user->id]);

            // Try to assign role, but don't fail if it doesn't exist
            try {
                $user->assignRole($config['role']);
                \Log::info('Role assigned successfully', ['role' => $config['role']]);
            } catch (\Exception $roleError) {
                \Log::warning('Role assignment failed, continuing without role', [
                    'role' => $config['role'],
                    'error' => $roleError->getMessage()
                ]);
            }

            \Log::info('Successfully created user', ['user_id' => $user->id]);
            return $user;
        } catch (\Exception $e) {
            \Log::error('Failed to provision default user', [
                'tenant_id' => $tenantId,
                'phone' => $phone,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            // Try to find existing user as fallback
            $existing = User::where('tenant_id', $tenantId)->where('phone', $phone)->first();
            if ($existing) {
                \Log::info('Found existing user as fallback', ['user_id' => $existing->id]);
                return $existing;
            }

            return null;
        }
    }
}

