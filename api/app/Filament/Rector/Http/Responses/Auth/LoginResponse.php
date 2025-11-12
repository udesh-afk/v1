<?php

namespace App\Filament\Rector\Http\Responses\Auth;

use Filament\Http\Responses\Auth\Contracts\LoginResponse as LoginResponseContract;
use Illuminate\Http\RedirectResponse;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request): RedirectResponse
    {
        $url = $this->resolveTargetUrl();

        return redirect($url);
    }

    protected function resolveTargetUrl(): string
    {
        try {
            return route('filament.rector.pages.dashboard');
        } catch (\Throwable $e) {
            return route('rector.home');
        }
    }
}



