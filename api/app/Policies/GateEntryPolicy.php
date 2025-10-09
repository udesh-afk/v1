<?php

namespace App\Policies;

use App\Models\GateEntry;
use App\Models\User;

class GateEntryPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Rector']);
    }

    public function create(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Guard', 'Campus Manager']);
    }

    public function view(User $user, GateEntry $entry): bool
    {
        return $user->tenant_id === $entry->tenant_id && $user->hasAnyRole(['Campus Manager', 'Rector']);
    }
}
