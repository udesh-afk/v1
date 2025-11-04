<?php

namespace App\Filament\Pages\Admin;

use Filament\Pages\Dashboard as BaseDashboard;

class Dashboard extends BaseDashboard
{
    protected static ?string $navigationIcon = 'heroicon-o-home';
    
    protected static ?int $navigationSort = 1;  // First in menu - Dashboard first
    
    protected function getHeaderWidgets(): array
    {
        return [
            \App\Filament\Widgets\SuperAdmin\SuperAdminKpisWidget::class,
            \App\Filament\Widgets\SuperAdmin\SuperAdminStatsWidget::class,
        ];
    }
    
    protected function getFooterWidgets(): array
    {
        return [
            // Additional widgets if needed
        ];
    }
}

