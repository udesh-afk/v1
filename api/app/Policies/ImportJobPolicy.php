<?php

namespace App\Policies;

use App\Models\ImportJob;
use App\Models\User;

class ImportJobPolicy
{
    public function create(User $user, string $kind): bool
    {
        return $user->tenant_id !== null
            && $user->hasRole('Campus Manager')
            && in_array($kind, ['students', 'room_allotments'], true);
    }

    public function update(User $user, ImportJob $job): bool
    {
        return $user->tenant_id !== null
            && $user->tenant_id === $job->tenant_id
            && $user->hasRole('Campus Manager');
    }
}
