<?php

namespace App\Services\Onboarding;

use App\Models\OnboardingWizard;
use App\Models\User;
use App\Support\Roles;
use Illuminate\Support\Facades\DB;

class ReadyCheckService
{
    public function flags(OnboardingWizard $wizard): array
    {
        $staffPlanned = (bool) count(data_get($wizard->payload, 'wizard.staff', []));
        
        // Query central database directly - all data is in single shared database
        // Staff users are created with role-specific kinds (Rector, CampusManager, Warden, etc.)
        // Check for any non-student users with staff roles instead of kind='staff'
        $staffProvisioned = $wizard->tenant_id ? User::query()
            ->where('tenant_id', $wizard->tenant_id)
            ->where('kind', '!=', 'student')  // Exclude students
            ->whereHas('roles', function ($query) {
                // Check for common staff roles
                $query->whereIn('name', [
                    'Rector',
                    'Campus Manager',
                    'Warden',
                    'Guard',
                    'Laundry Manager',
                    'Sports Manager',
                    'HK Supervisor',
                    'RM Supervisor',
                    'College Management',
                ]);
            })
            ->exists() : false;

        return [
            'staff_planned' => $staffPlanned,
            'staff_provisioned' => $staffProvisioned,
            'rector_present' => $this->checkRector($wizard),
            'campus_manager_present' => $this->checkCampusManager($wizard),
            'hostel_configured' => $this->checkHostel($wizard),
            'rooms_configured' => $this->checkRooms($wizard),
            'amenities_assigned' => $this->checkAmenities($wizard),
            'modules_assigned' => $this->checkModules($wizard),
        ];
    }

    /**
     * Alias for flags() method for backward compatibility
     */
    public function evaluate(OnboardingWizard $wizard): array
    {
        return $this->flags($wizard);
    }

    private function checkRector(OnboardingWizard $wizard): bool
    {
        if (!$wizard->tenant_id) {
            return false;
        }

        // Query central database directly - filter by tenant_id
        return User::query()
            ->where('tenant_id', $wizard->tenant_id)
            ->whereHas('roles', function ($query) {
                $query->where('name', Roles::RECTOR);
            })
            ->exists();
    }

    private function checkCampusManager(OnboardingWizard $wizard): bool
    {
        if (!$wizard->tenant_id) {
            return false;
        }

        // Query central database directly - filter by tenant_id
        return User::query()
            ->where('tenant_id', $wizard->tenant_id)
            ->whereHas('roles', function ($query) {
                $query->where('name', Roles::CAMPUS_MANAGER);
            })
            ->exists();
    }

    private function checkHostel(OnboardingWizard $wizard): bool
    {
        if (!$wizard->tenant_id) {
            return false;
        }

        // Query central database directly - filter by tenant_id
        return DB::table('hostels')
            ->where('tenant_id', $wizard->tenant_id)
            ->exists();
    }

    private function checkRooms(OnboardingWizard $wizard): bool
    {
        if (!$wizard->tenant_id) {
            return false;
        }

        $floors = data_get($wizard->payload, 'wizard.hostel_config.floors', []);
        if (empty($floors)) {
            return false;
        }

        $totalRooms = collect($floors)->sum('rooms');
        if ($totalRooms === 0) {
            return false;
        }

        // Query central database directly - filter by tenant_id
        return DB::table('rooms')
            ->where('tenant_id', $wizard->tenant_id)
            ->count() >= $totalRooms;
    }

    private function checkAmenities(OnboardingWizard $wizard): bool
    {
        if (!$wizard->tenant_id) {
            return false;
        }

        $amenities = data_get($wizard->payload, 'wizard.hostel_config.amenities', []);
        if (empty($amenities)) {
            return true; // No amenities selected is still valid
        }

        // Query central database directly - filter by tenant_id
        $hostel = DB::table('hostels')
            ->where('tenant_id', $wizard->tenant_id)
            ->first();

        if (!$hostel) {
            return false;
        }

        $assignedCount = DB::table('hostel_amenities')
            ->where('hostel_id', $hostel->id)
            ->count();

        return $assignedCount >= count($amenities);
    }

    private function checkModules(OnboardingWizard $wizard): bool
    {
        if (!$wizard->tenant_id) {
            return false;
        }

        $modules = data_get($wizard->payload, 'wizard.hostel_config.modules', []);
        if (empty($modules)) {
            return true; // No modules selected is still valid
        }

        // Query central database directly - filter by tenant_id
        $hostel = DB::table('hostels')
            ->where('tenant_id', $wizard->tenant_id)
            ->first();

        if (!$hostel) {
            return false;
        }

        $assignedCount = DB::table('hostel_modules')
            ->where('hostel_id', $hostel->id)
            ->count();

        return $assignedCount >= count($modules);
    }
}