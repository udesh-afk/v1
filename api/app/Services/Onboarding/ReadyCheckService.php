<?php

namespace App\Services\Onboarding;

use App\Models\OnboardingWizard;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ReadyCheckService
{
    public function flags(OnboardingWizard $wizard): array
    {
        $staffPlanned = (bool) count(data_get($wizard->payload, 'staff', []));
        $staffProvisioned = User::query()
            ->where('tenant_id', $wizard->tenant_id)
            ->where('kind', 'staff')
            ->exists();

        return [
            'staff_planned' => $staffPlanned,
            'staff_provisioned' => $staffProvisioned,
            'rector_present' => $this->checkRector($wizard),
            'campus_manager_present' => $this->checkCampusManager($wizard),
            'hostel_configured' => $this->checkHostel($wizard),
        ];
    }

    private function checkRector(OnboardingWizard $wizard): bool
    {
        return User::query()
            ->where('tenant_id', $wizard->tenant_id)
            ->whereHas('roles', function ($query) {
                $query->where('name', 'Rector');
            })
            ->exists();
    }

    private function checkCampusManager(OnboardingWizard $wizard): bool
    {
        return User::query()
            ->where('tenant_id', $wizard->tenant_id)
            ->whereHas('roles', function ($query) {
                $query->where('name', 'Campus Manager');
            })
            ->exists();
    }

    private function checkHostel(OnboardingWizard $wizard): bool
    {
        return DB::table('hostels')
            ->where('tenant_id', $wizard->tenant_id)
            ->exists();
    }
}