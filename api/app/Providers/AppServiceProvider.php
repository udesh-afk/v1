<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Register Horizon service provider
        if ($this->app->environment('local', 'production')) {
            $this->app->register(\Laravel\Horizon\HorizonServiceProvider::class);
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Register root route early for admin domain redirect
        // This must be before Filament routes are registered
        \Illuminate\Support\Facades\Route::middleware('web')->get('/', function () {
            $host = request()->getHost();
            
            // Check if admin domain
            $isAdminDomain = in_array($host, ['admin.mapservices.in', 'admin.localhost']) || 
                             (app()->environment('local') && str_contains($host, 'admin'));
            
            if ($isAdminDomain) {
                // Redirect to admin login
                return redirect('/admin/login');
            }
            
            // For non-admin domains, show welcome page
            return view('welcome');
        });
        // Add PII redaction processor to all log channels
        $this->app->make('log')->getLogger()->pushProcessor(new \App\Logging\RedactSensitiveDataProcessor());
        
        // Initialize Metrics service
        \App\Services\Metrics\Metrics::init();
        
        // Force HTTPS in production when FORCE_HTTPS is enabled
        if (config('app.env') === 'production' && env('FORCE_HTTPS', false)) {
            \Illuminate\Support\Facades\URL::forceScheme('https');
        }
    }
}
