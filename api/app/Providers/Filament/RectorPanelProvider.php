<?php

namespace App\Providers\Filament;

use App\Filament\Rector\Pages\Auth\OtpLogin;
use App\Filament\Rector\Pages\Dashboard;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\Widgets;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use App\Http\Middleware\VerifyCsrfToken;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;

class RectorPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->id('rector')
            ->path('rector')
            ->authGuard('web')
            // Use OTP login for Rector panel (phone + OTP)
            ->login(OtpLogin::class)
            ->brandName(fn () => tenant() ? tenant()->name . ' - MAP HMS (Rector)' : 'MAP - HMS (Rector)')
            ->brandLogo(asset('images/map-logo.svg'))
            ->brandLogoHeight('3rem')
            ->favicon(asset('images/map-logo.svg'))
            ->sidebarCollapsibleOnDesktop()
            ->colors([
                'primary' => Color::hex('#4F46E5'),  // Indigo for Rector panel
            ])
            ->discoverResources(in: app_path('Filament/Rector/Resources'), for: 'App\\Filament\\Rector\\Resources')
            ->discoverPages(in: app_path('Filament/Rector/Pages'), for: 'App\\Filament\\Rector\\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Rector/Widgets'), for: 'App\\Filament\\Rector\\Widgets')
            ->widgets([
                Widgets\AccountWidget::class,
            ])
            ->tenant(true)
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                InitializeTenancyByDomain::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                // Temporarily disable CSRF for local debugging of Livewire 419
                // VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}

