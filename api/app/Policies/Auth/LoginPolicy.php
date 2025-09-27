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

        if ($user->kind !== 'Student' || $user->tenant_id === null) {
            return false;
        }

        return ! $user->archived;
    }
}
