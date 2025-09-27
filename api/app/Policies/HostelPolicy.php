<?php

namespace App\Policies;

use App\Models\Hostel;
use App\Models\User;

class HostelPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->kind === 'Student';
    }

    public function view(User $user, Hostel $hostel): bool
    {
        return $user->tenant_id === $hostel->tenant_id;
    }
}
