<?php

namespace App\Providers\Filament;

use App\Services\SuperAdminProvisioner;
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
use App\Http\Middleware\SuperAdminAccess;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        SuperAdminProvisioner::ensure();

        return $panel
            ->id('admin')
            ->path('admin')  // Revert to 'admin' path - will handle root via redirect
            ->authGuard('web')
            ->login(\App\Filament\Admin\Pages\Auth\Login::class)
            ->passwordReset()
            ->homeUrl(fn () => route('filament.admin.pages.dashboard'))  // Set home URL to dashboard
            ->brandName('MAP - HMS')
            ->brandLogo(asset('images/map-logo.svg'))
            ->brandLogoHeight('3rem')
            ->favicon(asset('images/map-logo.svg'))
            ->colors([
                'primary' => Color::hex('#1E56D9'),
            ])
            ->discoverResources(in: app_path('Filament/Resources/Admin'), for: 'App\\Filament\\Resources\\Admin')
            ->discoverPages(in: app_path('Filament/Pages/Admin'), for: 'App\\Filament\\Pages\\Admin')
            ->pages([
                Pages\Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Widgets/SuperAdmin'), for: 'App\\Filament\\Widgets\\SuperAdmin')
            ->widgets([
                Widgets\AccountWidget::class,
                Widgets\FilamentInfoWidget::class,
                \App\Filament\Widgets\SuperAdmin\SuperAdminStatsWidget::class,
            ])
            ->tenant(null)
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
                SuperAdminAccess::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
