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
        // Get host from various sources
        $host = $request->getHost() ?: $request->header('Host') ?: $request->server('HTTP_HOST');
        $path = trim($request->getPathInfo(), '/');
        $uri = $request->getRequestUri();
        
        // Check if admin domain - multiple checks for reliability
        $isAdminDomain = false;
        if ($host) {
            $isAdminDomain = in_array($host, ['admin.mapservices.in', 'admin.localhost']) || 
                             (app()->environment('local') && str_contains($host, 'admin')) ||
                             str_contains($host, 'admin.mapservices.in') ||
                             str_contains($host, 'admin.localhost');
        }
        
        // Check if root path - multiple conditions
        $isRoot = ($path === '' || $path === '/' || $uri === '/' || $uri === '' || 
                   $request->is('/') || $request->path() === '') && 
                  $request->method() === 'GET';
        
        // Redirect admin domain root to login
        if ($isAdminDomain && $isRoot) {
            return redirect('/admin/login', 302);
        }
        
        return $next($request);
    }
}

