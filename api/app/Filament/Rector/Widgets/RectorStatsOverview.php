<?php

namespace App\Filament\Rector\Widgets;

use App\Models\Hostel;
use App\Models\Student;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class RectorStatsOverview extends BaseWidget
{
    protected function getStats(): array
    {
        try {
            $hostelCount = Hostel::count();
            $studentCount = Student::count();
            
            // Placeholder for pending approvals - will be implemented later
            $pendingApprovals = 0;

            return [
                Stat::make('Active Hostels', number_format($hostelCount))
                    ->description('Under your oversight')
                    ->descriptionIcon('heroicon-m-building-office')
                    ->color('primary'),
                Stat::make('Resident Students', number_format($studentCount))
                    ->description('Across all hostels')
                    ->descriptionIcon('heroicon-m-users')
                    ->color('success'),
                Stat::make('Pending Approvals', number_format($pendingApprovals))
                    ->description('Awaiting your decision')
                    ->descriptionIcon('heroicon-m-clock')
                    ->color($pendingApprovals > 0 ? 'warning' : 'success'),
            ];
        } catch (\Exception $e) {
            return [
                Stat::make('Active Hostels', '0')
                    ->description('Under your oversight')
                    ->descriptionIcon('heroicon-m-building-office')
                    ->color('primary'),
                Stat::make('Resident Students', '0')
                    ->description('Across all hostels')
                    ->descriptionIcon('heroicon-m-users')
                    ->color('success'),
                Stat::make('Pending Approvals', '0')
                    ->description('Awaiting your decision')
                    ->descriptionIcon('heroicon-m-clock')
                    ->color('success'),
            ];
        }
    }
}

