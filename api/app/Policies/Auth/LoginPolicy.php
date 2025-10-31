<?php

namespace App\Policies\Auth;

use App\Models\User;

class LoginPolicy
{
    /**
     * Check if user can attempt login (mobile API)
     */
    public function attempt(?User $user): bool
    {
        if ($user === null) {
            return true;
        }

        // Super Admin can access (no tenant_id check needed)
        if ($user->hasRole('Super Admin')) {
            return !$user->archived;
        }

        // All other users must have tenant_id
        if ($user->tenant_id === null) {
            return false;
        }

        // Allow Students and mobile-enabled roles
        $mobileRoles = ['student', 'guard', 'warden', 'hksupervisor', 'rmsupervisor', 'laundrymanager', 'sportsmanager'];
        $kind = strtolower((string) $user->kind);
        
        if (in_array($kind, $mobileRoles, true)) {
            return !$user->archived;
        }

        // Allow web-accessible roles for mobile app too (they have both web + mobile access)
        if ($user->hasAnyRole(['Campus Manager', 'Rector', 'College Mgmt'])) {
            return !$user->archived;
        }

        return false;
    }

    /**
     * Check if user can access web panels (Filament)
     */
    public function canAccessWeb(?User $user): bool
    {
        if ($user === null) {
            return false;
        }

        // Super Admin, Campus Manager, Rector, College Mgmt can access web
        return $user->hasAnyRole(['Super Admin', 'Campus Manager', 'Rector', 'College Mgmt']) 
            && !$user->archived;
    }
}
