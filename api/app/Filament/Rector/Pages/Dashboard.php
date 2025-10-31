<?php

namespace App\Filament\Rector\Pages;

use App\Filament\Rector\Widgets\RectorStatsOverview;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Widgets\AccountWidget;

class Dashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-home';

    protected static ?string $title = 'Rector Dashboard';

    public function getWidgets(): array
    {
        return [
            AccountWidget::class,
            RectorStatsOverview::class,
        ];
    }

    public function getColumns(): int | string | array
    {
        return [
            'md' => 2,
            'xl' => 3,
        ];
    }
}

