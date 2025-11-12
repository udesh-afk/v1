<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SkipAuthForLogin
{
    public function handle(Request $request, Closure $next)
    {
        // Skip authentication for login routes
        if ($request->routeIs(['filament.campus-manager.auth.login', 'filament.rector.auth.login', 'filament.college-management.auth.login'])) {
            return $next($request);
        }

        // Apply authentication for other routes
        return Auth::guard('web')->check() ? $next($request) : abort(403, 'Unauthorized');
    }
}
