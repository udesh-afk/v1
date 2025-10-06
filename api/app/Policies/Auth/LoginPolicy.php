<?php

namespace App\Policies\Auth;

use App\Models\User;

class LoginPolicy
{
    public function attempt(?User $user): bool
    {
        if ($user === null) {
            return true;
        }

        if ($user->tenant_id === null) {
            return false;
        }

        // Allow Students and mobile-enabled roles (Guard, Warden, Supervisors, Managers)
        $mobileRoles = ['Student', 'Guard', 'Warden', 'HKSupervisor', 'RMSupervisor', 'LaundryManager', 'SportsManager'];
        
        if (!in_array($user->kind, $mobileRoles) || $user->tenant_id === null) {
            return false;
        }

        return ! $user->archived;
    }
}
