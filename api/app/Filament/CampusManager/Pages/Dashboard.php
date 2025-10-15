<?php

namespace App\Filament\CampusManager\Pages;

use App\Filament\CampusManager\Widgets\CampusManager\StatsOverview;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Widgets\AccountWidget;

class Dashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-home';

    protected static ?string $title = 'Campus Manager Dashboard';

    public function getWidgets(): array
    {
        return [
            AccountWidget::class,
            StatsOverview::class,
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

