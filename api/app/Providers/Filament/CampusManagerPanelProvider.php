<?php

namespace App\Providers\Filament;

use App\Filament\CampusManager\Pages\Auth\PasswordLogin;
use App\Filament\CampusManager\Pages\Dashboard;
use App\Filament\CampusManager\Pages\RoomVisualization;
use App\Filament\CampusManager\Widgets\CampusManager\StatsOverview;
use App\Http\Middleware\SkipAuthForLogin;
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
use App\Http\Middleware\DevInitializeTenancyFromSession;
use App\Http\Middleware\DevExposeException;
use Illuminate\Support\Facades\Storage;

class CampusManagerPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->id('campus-manager')
            ->path('campus-manager')
<<<<<<< HEAD
            ->authGuard('web') // Use web guard that queries central database
            ->login(PasswordLogin::class) // Use password-based login
            // No domain restriction - accessible on any tenant subdomain
            ->brandName(fn () => tenant() ? tenant()->name . ' - MAP HMS (Campus Manager)' : 'MAP - HMS (Campus Manager)')
            ->brandLogo(function () {
                $tenant = tenant();
                if ($tenant && data_get($tenant, 'settings.branding.logo_path')) {
                    return \Illuminate\Support\Facades\Storage::url($tenant->settings['branding']['logo_path']);
                }
                return asset('images/map-logo.svg');  // Default MAP logo
            })
            ->brandLogoHeight('3rem')
            ->favicon(function () {
                $tenant = tenant();
                if ($tenant && data_get($tenant, 'settings.branding.logo_path')) {
                    return \Illuminate\Support\Facades\Storage::url($tenant->settings['branding']['logo_path']);
                }
                return asset('images/map-logo.svg');  // Default MAP logo
            })
            ->sidebarCollapsibleOnDesktop() // Match Super Admin panel
            ->homeUrl(fn () => route('filament.campus-manager.pages.dashboard'))
=======
            ->authGuard('web')
            ->login(OtpLogin::class)
            ->passwordReset()
            ->brandName('MAP - HMS (Campus Manager)')
            ->brandLogo(asset('images/map-logo.svg'))
            ->brandLogoHeight('3rem')
            ->favicon(asset('images/map-logo.svg'))
>>>>>>> upstream/main
            ->colors([
                'primary' => Color::hex('#1E56D9'),
            ])
            ->discoverResources(in: app_path('Filament/CampusManager/Resources'), for: 'App\\Filament\\CampusManager\\Resources')
            ->discoverPages(in: app_path('Filament/CampusManager/Pages'), for: 'App\\Filament\\CampusManager\\Pages')
            ->pages([
                Dashboard::class,
                RoomVisualization::class,
            ])
            ->discoverWidgets(in: app_path('Filament/CampusManager/Widgets'), for: 'App\\Filament\\CampusManager\\Widgets')
            ->widgets([
                \Filament\Widgets\AccountWidget::class,
            ])
<<<<<<< HEAD
=======
            ->tenant(null)
>>>>>>> upstream/main
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                SkipAuthForLogin::class,
            ]);
    }
}

