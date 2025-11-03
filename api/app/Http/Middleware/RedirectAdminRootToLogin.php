<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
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
        // Get host - try multiple methods
        $host = $request->getHost();
        if (!$host || $host === '') {
            $host = $request->header('Host') ?: ($_SERVER['HTTP_HOST'] ?? '');
        }
        
        // Get path - use raw path info
        $path = $request->getPathInfo();
        $uri = $request->getRequestUri();
        $method = strtoupper($request->method());
        
        // Debug logging in production
        if (app()->environment('production')) {
            Log::info('RedirectAdminRootToLogin middleware', [
                'host' => $host,
                'path' => $path,
                'uri' => $uri,
                'method' => $method,
                'getHost' => $request->getHost(),
                'headerHost' => $request->header('Host'),
                'serverHost' => $_SERVER['HTTP_HOST'] ?? null,
            ]);
        }
        
        // Check if admin domain
        $isAdminDomain = false;
        if ($host) {
            $hostLower = strtolower(trim($host));
            $isAdminDomain = str_contains($hostLower, 'admin.mapservices.in') || 
                             str_contains($hostLower, 'admin.localhost') ||
                             $hostLower === 'admin.mapservices.in' ||
                             $hostLower === 'admin.localhost';
        }
        
        // Check if root path
        $isRoot = ($path === '/' || $path === '') && $method === 'GET';
        
        // Debug
        if (app()->environment('production')) {
            Log::info('RedirectAdminRootToLogin check', [
                'isAdminDomain' => $isAdminDomain,
                'isRoot' => $isRoot,
                'shouldRedirect' => $isAdminDomain && $isRoot,
            ]);
        }
        
        // Redirect admin domain root to login immediately
        if ($isAdminDomain && $isRoot) {
            if (app()->environment('production')) {
                Log::info('Redirecting admin root to /admin/login');
            }
            // Use redirect helper
            return redirect('/admin/login', 302);
        }
        
        return $next($request);
    }
}

