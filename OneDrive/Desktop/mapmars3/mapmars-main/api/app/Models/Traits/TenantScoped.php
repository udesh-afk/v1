<?php

namespace App\Models\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * TenantScoped Trait
 * 
 * Automatically scope all queries to the authenticated user's tenant.
 * Prevents accidental cross-tenant data leaks.
 * 
 * Usage:
 *   class Student extends Model {
 *       use TenantScoped;
 *   }
 * 
 * To bypass tenant scoping in specific queries:
 *   Student::withoutGlobalScope('tenant')->get();
 */
trait TenantScoped
{
    /**
     * Boot the tenant scoped trait for a model.
     */
    protected static function bootTenantScoped(): void
    {
        // Apply tenant scope to all queries
        static::addGlobalScope('tenant', function (Builder $builder) {
            // Only apply if user is authenticated and has a tenant
            if (auth()->check() && auth()->user()->tenant_id) {
                $builder->where(
                    $builder->getModel()->getTable() . '.tenant_id',
                    auth()->user()->tenant_id
                );
            }
        });

        // Automatically set tenant_id on model creation
        static::creating(function (Model $model) {
            if (auth()->check() && auth()->user()->tenant_id) {
                if (!$model->tenant_id) {
                    $model->tenant_id = auth()->user()->tenant_id;
                }
            }
        });
    }
}

