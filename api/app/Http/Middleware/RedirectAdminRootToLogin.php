<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RedirectAdminRootToLogin
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Only handle root path on admin domain
        if ($request->is('/') && $request->method() === 'GET') {
            $host = $request->getHost();
            
            // Check if admin domain
            $isAdminDomain = in_array($host, ['admin.mapservices.in', 'admin.localhost']) || 
                             (app()->environment('local') && str_contains($host, 'admin'));
            
            if ($isAdminDomain) {
                // Redirect to admin login
                return redirect('/admin/login');
            }
        }
        
        return $next($request);
    }
}

