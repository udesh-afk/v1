<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Room;
use App\Models\User;

class RoomPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Rector']);
    }

    public function view(User $user, Room $room): bool
    {
        return $user->tenant_id === $room->tenant_id;
    }

    public function create(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasRole('Campus Manager');
    }

    public function update(User $user, Room $room): bool
    {
        return $user->tenant_id === $room->tenant_id && $user->hasRole('Campus Manager');
    }

    public function delete(User $user, Room $room): bool
    {
        return $user->tenant_id === $room->tenant_id && $user->hasRole('Campus Manager');
    }
}
