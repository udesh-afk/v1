<?php

namespace App\Enums;

/**
 * Tenant Lifecycle Status
 * 
 * Defines the possible states a tenant can be in throughout its lifecycle.
 */
enum TenantStatus: string
{
    case PROVISIONING = 'provisioning';  // During onboarding, not yet active
    case ACTIVE = 'active';              // Fully operational
    case SUSPENDED = 'suspended';        // Temporarily disabled (non-payment, policy violation)
    case ARCHIVED = 'archived';          // Long-term inactive, can be reactivated
    case DELETED = 'deleted';            // Soft deleted, pending hard delete

    /**
     * Get human-readable label
     */
    public function label(): string
    {
        return match($this) {
            self::PROVISIONING => 'Provisioning',
            self::ACTIVE => 'Active',
            self::SUSPENDED => 'Suspended',
            self::ARCHIVED => 'Archived',
            self::DELETED => 'Deleted',
        };
    }

    /**
     * Get color for badge display
     */
    public function color(): string
    {
        return match($this) {
            self::PROVISIONING => 'warning',
            self::ACTIVE => 'success',
            self::SUSPENDED => 'danger',
            self::ARCHIVED => 'secondary',
            self::DELETED => 'gray',
        };
    }

    /**
     * Check if tenant can access the system
     */
    public function canAccess(): bool
    {
        return in_array($this, [self::ACTIVE, self::PROVISIONING]);
    }
}

