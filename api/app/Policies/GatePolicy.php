<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class GatePolicy
{
    use HandlesAuthorization;

    public function out(User $user): bool
    {
        return $user->hasAnyRole(['Guard', 'Campus Manager', 'Super Admin']);
    }

    public function in(User $user): bool
    {
        return $user->hasAnyRole(['Guard', 'Campus Manager', 'Super Admin']);
    }

    public function listOutPasses(User $user): bool
    {
        return $user->hasAnyRole(['Guard', 'Campus Manager', 'Super Admin']);
    }

    public function devicesRegister(User $user): bool
    {
        return $user->hasAnyRole(['Campus Manager', 'Super Admin']);
    }

    public function devicesHeartbeat(User $user): bool
    {
        return $user->hasAnyRole(['Guard', 'Campus Manager', 'Super Admin']);
    }

    public function visitorsList(User $user): bool
    {
        return $user->hasAnyRole(['Guard', 'Campus Manager', 'Super Admin']);
    }

    public function visitorsAllow(User $user): bool
    {
        return $user->hasAnyRole(['Guard', 'Campus Manager', 'Super Admin']);
    }

    public function visitorsDeny(User $user): bool
    {
        return $user->hasAnyRole(['Guard', 'Campus Manager', 'Super Admin']);
    }
}


