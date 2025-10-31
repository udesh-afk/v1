<?php

namespace App\Providers\Filament;

use App\Filament\CampusManager\Pages\Auth\OtpLogin;
use App\Filament\CampusManager\Pages\Dashboard;
use App\Filament\CampusManager\Widgets\CampusManager\StatsOverview;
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
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

class CampusManagerPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->id('campus-manager')
            ->path('campus-manager')
            ->authGuard('web') // Use web guard that queries central database
            ->login(OtpLogin::class) // Use custom OTP-based login
            // No domain restriction - accessible on any tenant subdomain
            ->brandName(fn () => tenant() ? tenant()->name . ' - MAP HMS (Campus Manager)' : 'MAP - HMS (Campus Manager)')
            ->brandLogo(asset('images/map-logo.svg'))
            ->brandLogoHeight('3rem')
            ->favicon(asset('images/map-logo.svg'))
            ->sidebarCollapsibleOnDesktop() // Match Super Admin panel
            ->colors([
                'primary' => Color::hex('#FF6B35'),  // Match Super Admin - Dark Orange
            ])
            ->discoverResources(in: app_path('Filament/CampusManager/Resources'), for: 'App\\Filament\\CampusManager\\Resources')
            ->discoverPages(in: app_path('Filament/CampusManager/Pages'), for: 'App\\Filament\\CampusManager\\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/CampusManager/Widgets'), for: 'App\\Filament\\CampusManager\\Widgets')
            ->widgets([
                Widgets\AccountWidget::class,
                StatsOverview::class,
            ])
            ->tenant(true)
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                InitializeTenancyByDomain::class, // Re-enabled for proper tenant isolation
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
            // ->login() removed - already configured on line 34 with OtpLogin::class
    }
}
