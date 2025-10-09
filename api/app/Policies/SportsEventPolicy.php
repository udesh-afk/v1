<?php

namespace App\Policies;

use App\Models\SportsEvent;
use App\Models\User;

class SportsEventPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Sports Coordinator']);
    }

    public function view(User $user, SportsEvent $event): bool
    {
        return $user->tenant_id === $event->tenant_id && $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $this->viewAny($user);
    }

    public function update(User $user, SportsEvent $event): bool
    {
        return $user->tenant_id === $event->tenant_id && $this->viewAny($user);
    }
}
