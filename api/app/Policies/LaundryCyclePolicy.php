<?php

namespace App\Policies;

use App\Models\LaundryCycle;
use App\Models\User;

class LaundryCyclePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Laundry Staff']);
    }

    public function view(User $user, LaundryCycle $cycle): bool
    {
        return $user->tenant_id === $cycle->tenant_id && $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Laundry Staff']);
    }
}
