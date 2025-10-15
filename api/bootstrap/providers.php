<?php

return [
    App\Providers\AppServiceProvider::class,
    App\Providers\AuthServiceProvider::class,
    App\Providers\EventServiceProvider::class,
    App\Providers\Filament\AdminPanelProvider::class,
    App\Providers\Filament\CampusManagerPanelProvider::class,
    App\Providers\Filament\RectorPanelProvider::class,
    App\Providers\Filament\CollegeMgmtPanelProvider::class,
    App\Providers\HorizonServiceProvider::class,
    App\Providers\ReportsServiceProvider::class,
    App\Providers\TenancyServiceProvider::class, // Database-per-tenant architecture
];
