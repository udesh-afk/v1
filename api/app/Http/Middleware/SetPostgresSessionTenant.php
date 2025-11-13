<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

/**
 * Set PostgreSQL Session Tenant ID
 * 
 * This middleware sets the PostgreSQL session variable 'app.current_tenant_id'
 * when tenancy is initialized. This allows Row Level Security (RLS) policies
 * to automatically filter queries by tenant_id at the database level.
 * 
 * This middleware should run after InitializeTenancyByDomain.
 * 
 * Also provides a static method for setting the session variable from
 * background jobs and other non-HTTP contexts.
 */
class SetPostgresSessionTenant
{
    /**
     * Handle an incoming request.
     * 
     * Uses try/finally to ensure session variable is always cleared,
     * even if an exception occurs during request processing.
     */
    public function handle(Request $request, Closure $next): Response
    {
<<<<<<< HEAD
        $this->setTenantSessionVariableInstance();
=======
        $this->applyTenantSessionVariable();
>>>>>>> upstream/main

        try {
            return $next($request);
        } finally {
<<<<<<< HEAD
            $this->clearTenantSessionVariableInstance();
=======
            $this->resetTenantSessionVariable();
>>>>>>> upstream/main
        }
    }

    /**
     * Set PostgreSQL session variable for RLS policies.
     * Can be called from HTTP requests or background jobs.
     * 
     * @param string|null $tenantId Optional tenant ID. If null, uses tenant() helper.
     */
    public static function setTenantSessionVariable(?string $tenantId = null): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        $tenantId = $tenantId ?? (function_exists('tenant') && tenant() ? tenant()->id : null);

        if ($tenantId) {
            // Set PostgreSQL session variable for RLS policies
            // Use set_config() which supports parameter binding, unlike SET command
            DB::statement("SELECT set_config('app.current_tenant_id', ?, false)", [$tenantId]);
        }
    }

    /**
     * Clear PostgreSQL session variable after request/job completion.
     */
    public static function clearTenantSessionVariable(): void
    {
        if (DB::getDriverName() === 'pgsql') {
<<<<<<< HEAD
            // Use set_config with empty string or RESET command
            DB::statement("SELECT set_config('app.current_tenant_id', '', true)");
=======
            // Use RESET command for custom GUCs (SET ... = NULL is invalid syntax)
            DB::statement("RESET app.current_tenant_id");
>>>>>>> upstream/main
        }
    }

    /**
     * Set session variable from current tenant context.
     */
<<<<<<< HEAD
    protected function setTenantSessionVariableInstance(): void
=======
    protected function applyTenantSessionVariable(): void
>>>>>>> upstream/main
    {
        static::setTenantSessionVariable();
    }

    /**
     * Clear session variable after request.
     */
<<<<<<< HEAD
    protected function clearTenantSessionVariableInstance(): void
=======
    protected function resetTenantSessionVariable(): void
>>>>>>> upstream/main
    {
        static::clearTenantSessionVariable();
    }
}

