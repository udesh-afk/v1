<?php

namespace App\Providers\Filament;

use App\Filament\CollegeMgmt\Pages\Auth\OtpLogin;
use App\Filament\CollegeMgmt\Pages\Dashboard;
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

class CollegeMgmtPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->id('college-mgmt')
            ->path('college-mgmt')
            ->authGuard('web')
            ->login(OtpLogin::class)
            ->brandName(fn () => tenant() ? tenant()->name . ' - MAP HMS (Management)' : 'MAP - HMS (Management)')
            ->brandLogo(asset('images/map-logo.svg'))
            ->brandLogoHeight('3rem')
            ->favicon(asset('images/map-logo.svg'))
            ->sidebarCollapsibleOnDesktop()
            ->colors([
                'primary' => Color::hex('#059669'),  // Green for College Management panel
            ])
            ->discoverResources(in: app_path('Filament/CollegeMgmt/Resources'), for: 'App\\Filament\\CollegeMgmt\\Resources')
            ->discoverPages(in: app_path('Filament/CollegeMgmt/Pages'), for: 'App\\Filament\\CollegeMgmt\\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/CollegeMgmt/Widgets'), for: 'App\\Filament\\CollegeMgmt\\Widgets')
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
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}

