<?php

namespace App\Providers\Filament;

use App\Filament\Rector\Pages\Auth\OtpLogin;
use App\Filament\Rector\Pages\Dashboard;
use App\Filament\Rector\Pages\Insights;
use App\Filament\Rector\Resources\OutPassResource;
use App\Filament\Rector\Http\Responses\Auth\LoginResponse;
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
use App\Http\Middleware\DevInitializeTenancyFromSession;
use App\Http\Middleware\DevExposeException;
use Illuminate\Support\Facades\Storage;

class RectorPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        try {
            return $panel
            ->id('rector')
            ->path('rector')
            ->authGuard('web')
            ->login(OtpLogin::class)
            ->homeUrl(fn () => route('filament.rector.pages.dashboard'))
            ->brandName(fn () => tenant() ? tenant()->name . ' - MAP HMS (Rector)' : 'MAP - HMS (Rector)')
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
            ->sidebarCollapsibleOnDesktop()
            ->colors([
                'primary' => Color::hex('#1E56D9'),
            ])
            ->discoverResources(in: app_path('Filament/Rector/Resources'), for: 'App\\Filament\\Rector\\Resources')
            ->resources([
                OutPassResource::class,
            ])
            ->pages([
                Dashboard::class,
                Insights::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Rector/Widgets'), for: 'App\\Filament\\Rector\\Widgets')
            ->widgets([
                Widgets\AccountWidget::class,
            ])
            ->middleware([
                DevExposeException::class,
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                DevInitializeTenancyFromSession::class,
                ...(app()->environment('local') ? [] : [
                    PreventAccessFromCentralDomains::class,
                    InitializeTenancyByDomain::class,
                ]),
                \App\Http\Middleware\SetPostgresSessionTenant::class, // Required for RLS policies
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
        } catch (\Throwable $e) {
            if (app()->environment('local')) {
                \Log::error('RECTOR_PANEL_BOOT_ERR', [
                    'class' => get_class($e),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                ]);
            }
            throw $e;
        }
    }
}

