<?php

namespace App\Services\Onboarding;

use App\Models\OnboardingWizard;
use Illuminate\Support\Arr;

class ReadyCheckService
{
    public function evaluate(OnboardingWizard $wizard): array
    {
        $payload = $wizard->payload ?? [];

        return [
            'rector_present' => Arr::get($payload, 'staff.rector', false),
            'campus_manager_present' => Arr::get($payload, 'staff.campus_manager', false),
            'hostel_configured' => ! empty(Arr::get($payload, 'hostel', [])),
        ];
    }
}
