<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\URL;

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
        
        // Force HTTPS for all requests
        if (! $this->app->runningInConsole()) {
            $host = request()->getHost();

            // Force HTTPS for all doceframework.com domains
            if (str_ends_with($host, '.doceframework.com') || str_ends_with($host, 'doceframework.com')) {
                URL::forceScheme('https');
                URL::forceRootUrl('https://' . $host);
            }
        } elseif (config('app.env') === 'production' && env('FORCE_HTTPS', false)) {
            URL::forceScheme('https');
        }
    }
}
