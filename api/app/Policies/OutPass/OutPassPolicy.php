<?php

namespace App\Policies\OutPass;

use App\Enums\OutPassStatus;
use App\Models\Domain\OutPass\OutPass;
use App\Models\Student;
use App\Models\User;

class OutPassPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->tenant_id !== null && in_array($user->kind, ['Rector', 'CampusManager', 'SuperAdmin', 'Student'], true);
    }

    public function view(User $user, OutPass $outPass): bool
    {
        $attrs = $outPass->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            return (string) $user->tenant_id === (string) $outPass->tenant_id;
        }
        return true;
    }

    public function create(User $user): bool
    {
        return $user->tenant_id !== null && $user->kind === 'Student';
    }

    public function update(User $user, OutPass $outPass): bool
    {
        $attrs = $outPass->getAttributes() ?? [];
        $tenantMatches = true;

        if (array_key_exists('tenant_id', $attrs)) {
            $tenantMatches = (string) $user->tenant_id === (string) $outPass->tenant_id;
        }
<<<<<<< HEAD
        return in_array($user->kind, ['Rector', 'CampusManager'], true)
=======

        return $tenantMatches
            && in_array($user->kind, ['Rector', 'CampusManager'], true)
>>>>>>> upstream/main
            && $outPass->status === OutPassStatus::PENDING;
    }

    public function cancel(User $user, OutPass $outPass): bool
    {
        $attrs = $outPass->getAttributes() ?? [];
        if (array_key_exists('tenant_id', $attrs)) {
            if ((string) $user->tenant_id !== (string) $outPass->tenant_id) {
                return false;
            }
        }

        if ($user->kind === 'CampusManager' && in_array($outPass->status, [OutPassStatus::PENDING, OutPassStatus::APPROVED], true)) {
            return true;
        }

        $student = Student::query()->where('user_id', $user->id)->first();

        return $student?->id === $outPass->student_id
            && $outPass->status === OutPassStatus::PENDING;
    }
}
