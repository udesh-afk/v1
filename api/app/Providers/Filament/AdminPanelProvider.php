<?php

namespace App\Providers\Filament;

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
// use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains; // Not needed for admin panel

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->id('admin')
            ->path('admin')
            // ->domain('admin.localhost') // Commented for localhost testing
            ->authGuard('web')
            ->login()
            ->brandName('MAP - HMS (Super Admin)')
            ->brandLogo(asset('images/map-logo.svg'))
            ->brandLogoHeight('3rem')
            ->favicon(asset('images/map-logo.svg'))
            ->sidebarCollapsibleOnDesktop()
            ->colors([
                'primary' => Color::hex('#FF6B35'),  // Dark Orange
            ])
            ->discoverResources(in: app_path('Filament/Resources/Admin'), for: 'App\\Filament\\Resources\\Admin')
            ->discoverPages(in: app_path('Filament/Pages/Admin'), for: 'App\\Filament\\Pages\\Admin')
            ->pages([
                Pages\Dashboard::class,
            ])
            ->widgets([
                Widgets\AccountWidget::class,
                // Super Admin Stats Widget - Shows aggregated metrics across all tenants
                \App\Filament\Widgets\SuperAdmin\SuperAdminStatsWidget::class,
            ])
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
                // PreventAccessFromTenantDomains not needed when domain is commented out
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}