<?php

namespace App\Policies;

use App\Models\LaundryRequest;
use App\Models\User;

class LaundryRequestPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Laundry Staff']);
    }

    public function view(User $user, LaundryRequest $request): bool
    {
        return $user->tenant_id === $request->tenant_id && $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Laundry Staff']);
    }

    public function update(User $user, LaundryRequest $request): bool
    {
        return $user->tenant_id === $request->tenant_id && $user->hasAnyRole(['Campus Manager', 'Laundry Staff']);
    }
}
