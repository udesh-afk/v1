<?php

namespace App\Filament\CampusManager\Pages;

use App\Filament\CampusManager\Widgets\CampusManager\StatsOverview;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Widgets\AccountWidget;

class Dashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-home';

    protected static ?string $title = 'Campus Manager Dashboard';

    protected static ?string $slug = 'dashboard';

    protected static ?string $routeName = 'filament.campus-manager.pages.dashboard';

    public function getWidgets(): array
    {
        try {
            return [
                AccountWidget::class,
                StatsOverview::class,
            ];
        } catch (\Throwable $e) {
            if (app()->environment('local')) {
                \Log::error('CM_DASHBOARD_ERR', [
                    'class' => get_class($e),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                ]);
            }
            throw $e;
        }
    }

    public function getColumns(): int | string | array
    {
        return [
            'md' => 2,
            'xl' => 3,
        ];
    }
}






