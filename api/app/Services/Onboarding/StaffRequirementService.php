<?php

namespace App\Services\Onboarding;

use App\Models\User;
use App\Support\Roles;
use Illuminate\Support\Collection;

class StaffRequirementService
{
    /**
     * Roles that must be present before a tenant can be provisioned.
     */
    public function requiredRoles(): array
    {
        return [
            Roles::CAMPUS_MANAGER,
            Roles::WARDEN,
            Roles::GUARD,
            Roles::HK_SUPERVISOR,
            Roles::RM_SUPERVISOR,
            Roles::LAUNDRY_MANAGER,
            Roles::SPORTS_MANAGER,
        ];
    }

    /**
     * Determine which required roles are missing from the wizard staff payload.
     */
    public function missingFromPayload(array $staffPayload): Collection
    {
        $roles = collect($staffPayload)
            ->map(fn ($staff) => $staff['role'] ?? null)
            ->filter()
            ->map(fn ($role) => (string) $role)
            ->values();

        return collect($this->requiredRoles())
            ->reject(fn ($role) => $roles->contains($role));
    }

    /**
     * Determine which required roles have not yet been provisioned in the tenant database.
     */
    public function missingForTenant(string|int $tenantId): Collection
    {
        return collect($this->requiredRoles())
            ->reject(function (string $role) use ($tenantId) {
                return User::query()
                    ->where('tenant_id', (string) $tenantId)
                    ->whereHas('roles', fn ($query) => $query->where('name', $role))
                    ->exists();
            });
    }
}





