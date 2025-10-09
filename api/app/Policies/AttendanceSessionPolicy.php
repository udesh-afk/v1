<?php

namespace App\Policies;

use App\Models\AttendanceSession;
use App\Models\User;

class AttendanceSessionPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Rector']);
    }

    public function view(User $user, AttendanceSession $session): bool
    {
        return $user->tenant_id === $session->tenant_id && $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager']);
    }

    public function update(User $user, AttendanceSession $session): bool
    {
        return $user->tenant_id === $session->tenant_id && $user->hasAnyRole(['Campus Manager', 'Rector', 'Guard']);
    }
}
