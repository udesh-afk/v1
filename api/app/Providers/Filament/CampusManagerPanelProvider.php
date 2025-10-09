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

class CampusManagerPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->id('campus-manager')
            ->path('campus-manager')
            ->colors([
                'primary' => Color::hex('#1E56D9'),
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
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                // VerifyCsrfToken::class, // Temporarily disabled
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
