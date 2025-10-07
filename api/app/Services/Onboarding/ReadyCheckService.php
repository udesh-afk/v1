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
        $staffPlanned = (bool) count(data_get($wizard->payload, 'staff', []));
        $staffProvisioned = $wizard->tenant_id ? User::query()
            ->where('tenant_id', $wizard->tenant_id)
            ->where('kind', 'staff')
            ->exists() : false;

        return [
            'staff_planned' => $staffPlanned,
            'staff_provisioned' => $staffProvisioned,
            'rector_present' => $this->checkRector($wizard),
            'campus_manager_present' => $this->checkCampusManager($wizard),
            'hostel_configured' => $this->checkHostel($wizard),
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

        return DB::table('hostels')
            ->where('tenant_id', $wizard->tenant_id)
            ->exists();
    }
}