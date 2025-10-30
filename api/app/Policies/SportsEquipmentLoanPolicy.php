<?php

namespace App\Policies;

use App\Models\SportsEquipmentLoan;
use App\Models\User;
use App\Support\Roles;

class SportsEquipmentLoanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
            Roles::STUDENT,
        ]);
    }

    public function view(User $user, SportsEquipmentLoan $loan): bool
    {
        $attrs = $loan->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $loan->tenant_id) {
                return false;
            }
        }
        return (
            $user->hasAnyRole([Roles::CAMPUS_MANAGER, Roles::SPORTS_MANAGER]) ||
            ($user->hasRole(Roles::STUDENT) && $user->student?->id === $loan->student_id)
        );
    }

    public function create(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
        ]);
    }

    public function update(User $user, SportsEquipmentLoan $loan): bool
    {
        $attrs = $loan->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $loan->tenant_id) {
                return false;
            }
        }
        return $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
        ]);
    }

    public function delete(User $user, SportsEquipmentLoan $loan): bool
    {
        $attrs = $loan->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $loan->tenant_id) {
                return false;
            }
        }
        return $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
        ]);
    }

    public function checkout(User $user, SportsEquipmentLoan $loan): bool
    {
        $attrs = $loan->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $loan->tenant_id) {
                return false;
            }
        }
        return $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
        ]);
    }

    public function return(User $user, SportsEquipmentLoan $loan): bool
    {
        $attrs = $loan->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $loan->tenant_id) {
                return false;
            }
        }
        return $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
        ]);
    }

    public function markLost(User $user, SportsEquipmentLoan $loan): bool
    {
        $attrs = $loan->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $loan->tenant_id) {
                return false;
            }
        }
        return $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
        ]);
    }

    public function markDamaged(User $user, SportsEquipmentLoan $loan): bool
    {
        $attrs = $loan->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $loan->tenant_id) {
                return false;
            }
        }
        return $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
        ]);
    }

    public function extend(User $user, SportsEquipmentLoan $loan): bool
    {
        $attrs = $loan->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $loan->tenant_id) {
                return false;
            }
        }
        return $user->hasAnyRole([
            Roles::CAMPUS_MANAGER,
            Roles::SPORTS_MANAGER,
        ]);
    }
}
