<?php

namespace App\Policies;

use App\Models\Notice;
use App\Models\User;

class NoticePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && $user->hasAnyRole(['Campus Manager', 'Rector', 'Super Admin', 'Student']);
    }

    public function view(User $user, Notice $notice): bool
    {
        return $user->tenant_id === $notice->tenant_id && $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $this->viewAny($user);
    }

    public function update(User $user, Notice $notice): bool
    {
        return $user->tenant_id === $notice->tenant_id && $this->viewAny($user);
    }

    public function delete(User $user, Notice $notice): bool
    {
        return $user->tenant_id === $notice->tenant_id && $user->hasAnyRole(['Campus Manager', 'Super Admin']);
    }
}
