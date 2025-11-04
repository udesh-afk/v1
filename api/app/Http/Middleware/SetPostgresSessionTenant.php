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
     */
    public function handle(Request $request, Closure $next): Response
    {
        $this->setTenantSessionVariable();

        $response = $next($request);

        $this->clearTenantSessionVariable();

        return $response;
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
            DB::statement("SET app.current_tenant_id = ?", [$tenantId]);
        }
    }

    /**
     * Clear PostgreSQL session variable after request/job completion.
     */
    public static function clearTenantSessionVariable(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement("SET app.current_tenant_id = NULL");
        }
    }

    /**
     * Set session variable from current tenant context.
     */
    protected function setTenantSessionVariable(): void
    {
        static::setTenantSessionVariable();
    }

    /**
     * Clear session variable after request.
     */
    protected function clearTenantSessionVariable(): void
    {
        static::clearTenantSessionVariable();
    }
}

