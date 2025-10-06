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
        $mobileRoles = ['student', 'guard', 'warden', 'hksupervisor', 'rmsupervisor', 'laundrymanager', 'sportsmanager'];
        $kind = strtolower((string) $user->kind); // handles 'Student' vs 'student'
        
        if (!in_array($kind, $mobileRoles, true) || $user->tenant_id === null) {
            return false;
        }

        return ! $user->archived;
    }
}
