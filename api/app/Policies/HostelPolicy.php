<?php

namespace App\Policies;

use App\Models\Hostel;
use App\Models\User;

class HostelPolicy
{
    public function viewAny(User $user): bool
    {
        // Allow Super Admin and users with tenant_id to view hostels
        return $user->hasRole('Super Admin') || $user->tenant_id !== null;
    }

    public function view(User $user, Hostel $hostel): bool
    {
        return $user->tenant_id === $hostel->tenant_id;
    }
}
