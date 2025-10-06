<?php

namespace App\Filament\Pages\Admin;

use App\Filament\Widgets\SuperAdmin\SuperAdminKpisWidget;
use App\Filament\Widgets\SuperAdmin\TicketsByPriorityChart;
use App\Filament\Widgets\SuperAdmin\AttendanceClosureChart;
use Filament\Pages\Dashboard as BaseDashboard;

class SuperAdminDashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-chart-bar-square';

    protected static ?string $navigationLabel = 'Super Admin Dashboard';

    protected static ?string $navigationGroup = 'Super Admin';

    protected static string $view = 'filament.pages.dashboard';

    public static function canAccess(): bool
    {
        return auth()->user()->hasRole('Super Admin') && 
               config('features.super_admin_staff_mgmt', false);
    }

    public function getWidgets(): array
    {
        return [
            SuperAdminKpisWidget::class,
            TicketsByPriorityChart::class,
            AttendanceClosureChart::class,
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