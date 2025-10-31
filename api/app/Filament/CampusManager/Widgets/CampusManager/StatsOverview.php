<?php

namespace App\Filament\CampusManager\Widgets\CampusManager;

use App\Models\Hostel;
use App\Models\Student;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class StatsOverview extends BaseWidget
{
    protected function getStats(): array
    {
        try {
            // These models are in the tenant database, so we don't need tenant_id filtering
            $hostelCount = Hostel::count();
            $studentCount = Student::count();
            
            // For now, we'll use a placeholder for overnight requests since the table doesn't exist yet
            $pendingOvernight = 0;

            return [
                Stat::make('Active Hostels', number_format($hostelCount))
                    ->description('Managed under your campuses')
                    ->descriptionIcon('heroicon-m-building-office')
                    ->color('primary'),
                Stat::make('Resident Students', number_format($studentCount))
                    ->description('Across your hostels')
                    ->descriptionIcon('heroicon-m-users')
                    ->color('success'),
                Stat::make('Pending Requests', number_format($pendingOvernight))
                    ->description('Awaiting approval')
                    ->descriptionIcon('heroicon-m-clock')
                    ->color($pendingOvernight > 0 ? 'warning' : 'success'),
            ];
        } catch (\Exception $e) {
            // If there's any database error, return safe defaults
            return [
                Stat::make('Active Hostels', '0')
                    ->description('Managed under your campuses')
                    ->descriptionIcon('heroicon-m-building-office')
                    ->color('primary'),
                Stat::make('Resident Students', '0')
                    ->description('Across your hostels')
                    ->descriptionIcon('heroicon-m-users')
                    ->color('success'),
                Stat::make('Pending Requests', '0')
                    ->description('Awaiting approval')
                    ->descriptionIcon('heroicon-m-clock')
                    ->color('success'),
            ];
        }
    }
}
