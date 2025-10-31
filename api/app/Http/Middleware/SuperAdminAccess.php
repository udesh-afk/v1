<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SuperAdminAccess
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Skip authentication check for auth routes (login, logout, etc.)
        if ($request->is('admin/login*') || $request->is('admin/logout*')) {
            return $next($request);
        }

        if (!auth()->check()) {
            return redirect()->route('filament.admin.auth.login');
        }

        $user = auth()->user();
        
        // DEBUG: Log the check when DEBUG_403 is enabled
        if (env('DEBUG_403', false)) {
            \Log::info('SuperAdminAccess check', [
                'user_id' => $user->id,
                'email' => $user->email,
                'connection' => $user->getConnectionName(),
                'has_super_admin' => $user->hasRole('Super Admin'),
                'roles' => $user->roles->pluck('name')->toArray(),
                'guard' => auth()->getDefaultDriver(),
            ]);
        }
        
        if (!$user->hasRole('Super Admin')) {
            abort(403, 'Access denied. Super Admin role required. User roles: ' . $user->roles->pluck('name')->join(', '));
        }

        return $next($request);
    }
}
