<?php

namespace App\Providers\Filament;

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
            // No domain restriction - accessible on any tenant subdomain
            ->brandName(fn () => tenant() ? tenant()->name . ' - MAP HMS' : 'MAP - HMS')
            ->brandLogo(asset('images/map-logo.svg'))
            ->brandLogoHeight('3rem')
            ->favicon(asset('images/map-logo.svg'))
            ->colors([
                'primary' => [
                    50 => '#FFF5F2',
                    100 => '#FFE5DC',
                    200 => '#FFCBB8',
                    300 => '#FFA98A',
                    400 => '#FF8760',
                    500 => '#FF6B35',
                    600 => '#E55A2B',
                    700 => '#CC4920',
                    800 => '#B33818',
                    900 => '#992E13',
                    950 => '#801F0D',
                ],
                'gray' => Color::Slate,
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
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                InitializeTenancyByDomain::class, // Initialize tenant context from subdomain
                // PreventAccessFromCentralDomains::class, // Temporarily disabled for localhost testing
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ])
            ->login();
    }
}
