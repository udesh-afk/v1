<?php

namespace App\Filament\Pages\Admin;

use App\Filament\Widgets\SuperAdmin\SuperAdminKpisWidget;
use App\Filament\Widgets\SuperAdmin\TicketsByPriorityChart;
use App\Filament\Widgets\SuperAdmin\AttendanceClosureChart;
use Filament\Pages\Page;

class SuperAdminDashboard extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-chart-bar-square';

    protected static ?string $navigationLabel = 'Super Admin Dashboard';

    protected static ?string $navigationGroup = 'Super Admin';

    protected static string $view = 'filament.pages.admin.super-admin-dashboard';

    public static function canAccess(): bool
    {
        return auth()->user()->hasRole('Super Admin') || 
               config('features.super_admin_staff_mgmt', true);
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