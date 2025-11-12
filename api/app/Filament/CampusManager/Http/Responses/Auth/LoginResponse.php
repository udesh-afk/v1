<?php

namespace App\Filament\CampusManager\Http\Responses\Auth;

use Filament\Http\Responses\Auth\Contracts\LoginResponse as LoginResponseContract;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Redirect;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request): RedirectResponse
    {
        $url = $this->resolveTargetUrl();

        return Redirect::to($url);
    }

    protected function resolveTargetUrl(): string
    {
        try {
            return route('filament.campus-manager.pages.dashboard');
        } catch (\Throwable $e) {
            try {
                return route('filament.campus-manager.resources.campuses.index');
            } catch (\Throwable $inner) {
                return url('/campus-manager');
            }
        }
    }
}

