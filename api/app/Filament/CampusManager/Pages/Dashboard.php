<?php

namespace App\Filament\CampusManager\Pages;

use App\Filament\Widgets\AttendanceComplianceBar;
use App\Filament\Widgets\ChecklistCompletionBar;
use App\Filament\Widgets\DevicesHealthStats;
use App\Filament\Widgets\LateReturnsDonut;
use App\Filament\Widgets\OccupancyStats;
use App\Filament\Widgets\OutPassTrend;
use App\Filament\Widgets\TicketsSlaPie;
use Filament\Pages\Dashboard as BaseDashboard;

class Dashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-home';

    protected static string $view = 'filament.pages.dashboard';

    public function getWidgets(): array
    {
        return [
            OccupancyStats::class,
            OutPassTrend::class,
            LateReturnsDonut::class,
            AttendanceComplianceBar::class,
            ChecklistCompletionBar::class,
            TicketsSlaPie::class,
            DevicesHealthStats::class,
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

