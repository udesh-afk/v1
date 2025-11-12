<?php

namespace App\Filament\Rector\Pages;

use App\Filament\Rector\Widgets\RectorStatsOverview;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Widgets\AccountWidget;

class Dashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-home';

    protected static ?string $title = 'Rector Dashboard';
    
    protected static ?string $slug = 'dashboard';

    protected static ?string $routeName = 'filament.rector.pages.dashboard';

    public function getWidgets(): array
    {
        try {
            return [
                AccountWidget::class,
                RectorStatsOverview::class,
            ];
        } catch (\Throwable $e) {
            if (app()->environment('local')) {
                \Log::error('RECTOR_DASHBOARD_ERR', [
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

