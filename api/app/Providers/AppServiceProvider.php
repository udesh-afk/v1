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
