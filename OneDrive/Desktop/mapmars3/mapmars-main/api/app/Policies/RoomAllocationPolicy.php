<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\RoomAllocation;
use App\Models\User;

class RoomAllocationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Rector']);
    }

    public function view(User $user, RoomAllocation $allocation): bool
    {
        return $user->tenant_id !== null
            && $user->tenant_id === $allocation->tenant_id
            && $user->hasAnyRole(['Campus Manager', 'Rector']);
    }

    public function create(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasRole('Campus Manager');
    }

    public function update(User $user, RoomAllocation $allocation): bool
    {
        return $user->tenant_id !== null
            && $user->tenant_id === $allocation->tenant_id
            && $user->hasRole('Campus Manager');
    }

    public function delete(User $user, RoomAllocation $allocation): bool
    {
        return $user->tenant_id !== null
            && $user->tenant_id === $allocation->tenant_id
            && $user->hasRole('Campus Manager');
    }
}
