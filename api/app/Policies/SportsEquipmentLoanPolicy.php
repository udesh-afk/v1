<?php

namespace App\Policies;

use App\Models\SportsEquipmentLoan;
use App\Models\User;

class SportsEquipmentLoanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Sports Coordinator']);
    }

    public function view(User $user, SportsEquipmentLoan $loan): bool
    {
        return $user->tenant_id === $loan->tenant_id && $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $this->viewAny($user);
    }

    public function update(User $user, SportsEquipmentLoan $loan): bool
    {
        return $this->viewAny($user) && $user->tenant_id === $loan->tenant_id;
    }
}
