<?php

namespace App\Models;

use App\Enums\TenantStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
 * - Lifecycle management (active, suspended, archived)
 * - Subscription tracking (offline sales model)
 */
class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains, HasFactory, SoftDeletes;

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'status' => TenantStatus::class,
        'suspended_at' => 'datetime',
        'archived_at' => 'datetime',
        'subscription_starts_at' => 'date',
        'subscription_ends_at' => 'date',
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
            'status',
            'suspended_at',
            'suspended_reason',
            'archived_at',
            'subscription_plan',
            'subscription_amount',
            'subscription_starts_at',
            'subscription_ends_at',
            'payment_mode',
            'payment_notes',
            'addon_security',
            'addon_sports',
            'addon_laundry',
            'settings',
            'data', // Required by stancl/tenancy
            'deleted_at',
        ];
    }
    
    /**
     * Get status as string for display
     */
    public function getStatusLabelAttribute(): string
    {
        if ($this->status instanceof TenantStatus) {
            return $this->status->label();
        }
        
        return ucfirst($this->status ?? 'unknown');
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

    /**
     * Get all campuses for this tenant.
     * Uses a raw connection to the tenant's database.
     */
    public function campuses(): HasMany
    {
        // This relationship must be defined but won't be directly used
        // because campuses are in the tenant's own database, not the central database
        return $this->hasMany(Campus::class);
    }

    /**
     * Get all hostels for this tenant.
     * Uses a raw connection to the tenant's database.
     */
    public function hostels(): HasMany
    {
        // This relationship must be defined but won't be directly used
        // because hostels are in the tenant's own database, not the central database
        return $this->hasMany(Hostel::class);
    }

    /**
     * Suspend the tenant (blocks all logins, keeps data)
     */
    public function suspend(string $reason): void
    {
        $this->update([
            'status' => TenantStatus::SUSPENDED,
            'suspended_at' => now(),
            'suspended_reason' => $reason,
        ]);
        
        // TODO: Dispatch event to terminate active sessions
        // event(new TenantSuspended($this));
    }

    /**
     * Archive the tenant (long-term inactive, can reactivate)
     */
    public function archive(): void
    {
        $this->update([
            'status' => TenantStatus::ARCHIVED,
            'archived_at' => now(),
        ]);
    }

    /**
     * Reactivate a suspended or archived tenant
     */
    public function reactivate(): void
    {
        $this->update([
            'status' => TenantStatus::ACTIVE,
            'suspended_at' => null,
            'suspended_reason' => null,
            'archived_at' => null,
        ]);
    }

    /**
     * Check if tenant can access the system
     */
    public function canAccess(): bool
    {
        if ($this->status instanceof TenantStatus) {
            return $this->status->canAccess();
        }
        
        // Fallback for string comparison
        return in_array($this->status, ['active', 'provisioning']);
    }

    /**
     * Check if subscription is expired
     */
    public function isSubscriptionExpired(): bool
    {
        if (!$this->subscription_ends_at) {
            return false;
        }
        
        return $this->subscription_ends_at->isPast();
    }

    /**
     * Scope: Active tenants only
     */
    public function scopeActive($query)
    {
        return $query->where('status', TenantStatus::ACTIVE->value);
    }

    /**
     * Scope: Suspended tenants
     */
    public function scopeSuspended($query)
    {
        return $query->where('status', TenantStatus::SUSPENDED->value);
    }

    /**
     * Scope: Archived tenants
     */
    public function scopeArchived($query)
    {
        return $query->where('status', TenantStatus::ARCHIVED->value);
    }

    /**
     * Scope: Provisioning (onboarding in progress)
     */
    public function scopeProvisioning($query)
    {
        return $query->where('status', TenantStatus::PROVISIONING->value);
    }
}

