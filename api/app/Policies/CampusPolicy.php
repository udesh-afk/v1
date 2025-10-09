<?php

namespace App\Policies;

use App\Models\Campus;
use App\Models\User;

class CampusPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->kind === 'Student';
    }

    public function view(User $user, Campus $campus): bool
    {
        return $user->tenant_id === $campus->tenant_id;
    }
}
