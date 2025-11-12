<?php

namespace App\Filament\CollegeMgmt\Http\Responses\Auth;

use Filament\Http\Responses\Auth\Contracts\LoginResponse as LoginResponseContract;
use Illuminate\Http\RedirectResponse;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request): RedirectResponse
    {
        // Try to redirect to dashboard, but fallback to panel root if route doesn't exist
        try {
            return redirect()->route('filament.college-mgmt.pages.dashboard');
        } catch (\Exception $e) {
            // If dashboard route doesn't exist, redirect to panel root
            return redirect()->to('/college-mgmt');
        }
    }
}





