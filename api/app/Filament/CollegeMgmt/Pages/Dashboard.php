<?php

namespace App\Filament\CollegeMgmt\Pages;

use App\Filament\CollegeMgmt\Widgets\CollegeMgmtStatsOverview;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Widgets\AccountWidget;

class Dashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-home';

    protected static ?string $title = 'College Management Dashboard';

    public function getWidgets(): array
    {
        return [
            AccountWidget::class,
            CollegeMgmtStatsOverview::class,
        ];
    }

    public function getColumns(): int | string | array
    {
        return [
            'md' => 2,
            'xl' => 4,
        ];
    }
}

