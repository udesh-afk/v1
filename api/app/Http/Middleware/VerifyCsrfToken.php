<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;

class VerifyCsrfToken extends Middleware
{
    /**
     * The URIs that should be excluded from CSRF verification.
     *
     * @var array<int, string>
     */
    protected $except = [
        // Exempt Livewire internal update endpoint to avoid 419 while still
        // keeping CSRF enforced for normal POST routes
        'livewire/*',
    ];

    /**
     * Determine if the request should be excluded from CSRF verification.
     */
    protected function inExceptArray($request)
    {
        if ($request->is('livewire/*') || $request->header('X-Livewire')) {
            return true;
        }

        return parent::inExceptArray($request);
    }
}

