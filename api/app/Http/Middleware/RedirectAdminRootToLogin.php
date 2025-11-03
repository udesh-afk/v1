<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RedirectAdminRootToLogin
{
    /**
     * Handle an incoming request.
     * Redirects admin domain root to /admin/login
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Get host - try multiple methods (global middleware may not have all Laravel helpers)
        $host = $request->getHost();
        if (!$host || $host === '') {
            $host = $request->header('Host') ?: $_SERVER['HTTP_HOST'] ?? '';
        }
        
        // Get path - use raw path info
        $path = $request->getPathInfo();
        $uri = $request->getRequestUri();
        
        // Check if admin domain
        $isAdminDomain = false;
        if ($host) {
            $hostLower = strtolower($host);
            $isAdminDomain = str_contains($hostLower, 'admin.mapservices.in') || 
                             str_contains($hostLower, 'admin.localhost') ||
                             (app()->environment('local') && str_contains($hostLower, 'admin'));
        }
        
        // Check if root path - use strict path checking
        $isRoot = ($path === '/' || $path === '' || $uri === '/' || $uri === '') && 
                  strtoupper($request->method()) === 'GET';
        
        // Redirect admin domain root to login immediately
        if ($isAdminDomain && $isRoot) {
            // Use response()->redirectTo() for guaranteed redirect
            return response()->redirectTo('/admin/login', 302);
        }
        
        return $next($request);
    }
}

