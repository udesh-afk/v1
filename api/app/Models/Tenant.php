<?php

namespace App\Models;

use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;

/**
 * Tenant Model (Database-Per-Tenant Architecture)
 * 
 * This model represents a tenant in the database-per-tenant architecture.
 * Each tenant gets their own database with complete data isolation.
 * 
 * Tenant Hierarchy:
 * - Tenant (University/Organization) → Has own database
 *   ├── Domains (Subdomains for access)
 *   └── All tenant data lives in separate database
 * 
 * Features:
 * - Automatic database creation/deletion
 * - Subdomain routing (e.g., jnu.yourapp.com)
 * - Complete data isolation
 * - Custom tenant settings (addons, configuration)
 */
class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'addon_security' => 'boolean',
        'addon_sports' => 'boolean',
        'addon_laundry' => 'boolean',
        'settings' => 'array',
        'data' => 'array', // Required by stancl/tenancy
    ];

    /**
     * Custom columns beyond the default stancl tenants table.
     * These will be stored in the central database tenants table.
     */
    public static function getCustomColumns(): array
    {
        return [
            'id',
            'code',
            'name',
            'addon_security',
            'addon_sports',
            'addon_laundry',
            'settings',
            'data', // Required by stancl/tenancy
        ];
    }

    /**
     * Get the tenant's primary subdomain.
     */
    public function getPrimaryDomainAttribute(): ?string
    {
        return $this->domains()->first()?->domain;
    }

    /**
     * Check if a specific addon is enabled.
     */
    public function hasAddon(string $addon): bool
    {
        $field = "addon_{$addon}";
        return $this->{$field} ?? false;
    }

    /**
     * Get a setting value.
     */
    public function getSetting(string $key, $default = null)
    {
        return data_get($this->settings, $key, $default);
    }

    /**
     * Set a setting value.
     */
    public function setSetting(string $key, $value): self
    {
        $settings = $this->settings ?? [];
        data_set($settings, $key, $value);
        $this->settings = $settings;
        return $this;
    }
}

