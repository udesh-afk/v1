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
 */
class SetPostgresSessionTenant
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Only set session variable on PostgreSQL
        if (DB::getDriverName() === 'pgsql' && function_exists('tenant') && tenant()) {
            $tenantId = tenant()->id;
            
            // Set PostgreSQL session variable for RLS policies
            DB::statement("SET app.current_tenant_id = ?", [$tenantId]);
        }

        $response = $next($request);

        // Clear session variable after request
        if (DB::getDriverName() === 'pgsql') {
            DB::statement("SET app.current_tenant_id = NULL");
        }

        return $response;
    }
}

