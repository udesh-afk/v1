<?php

namespace App\Policies;

use App\Models\OnboardingWizard;
use App\Models\User;

class OnboardingWizardPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('Super Admin');
    }

    public function view(User $user, OnboardingWizard $wizard): bool
    {
        return $user->hasRole('Super Admin');
    }

    public function create(User $user): bool
    {
        return $user->hasRole('Super Admin');
    }

    public function update(User $user, OnboardingWizard $wizard): bool
    {
        return $user->hasRole('Super Admin');
    }
}
