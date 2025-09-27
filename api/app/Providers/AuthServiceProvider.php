<?php

namespace App\Providers;

use App\Models\Domain\OutPass\OutPass;
use App\Models\User;
use App\Policies\Filament\AccessPolicy as FilamentAccessPolicy;
use App\Policies\OutPass\OutPassPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        OutPass::class => OutPassPolicy::class,
        User::class => FilamentAccessPolicy::class,
    ];

    public function boot(): void
    {
        $this->registerPolicies();

        Gate::define('viewFilament', [FilamentAccessPolicy::class, 'access']);
        Gate::define('viewCampusManagerPanel', [FilamentAccessPolicy::class, 'campusManager']);

        Route::bind('outpass', function ($value) {
            return OutPass::query()
                ->whereKey($value)
                ->with(['student', 'hostel'])
                ->firstOrFail();
        });
    }
}
