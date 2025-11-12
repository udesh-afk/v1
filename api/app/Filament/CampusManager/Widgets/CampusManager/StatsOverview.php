<?php

namespace App\Filament\CampusManager\Widgets\CampusManager;

use App\Enums\OutPassStatus;
use App\Models\Hostel;
use App\Models\Student;
use App\Models\Domain\OutPass\OutPass;
use App\Models\Ticket;
use App\Models\Incident;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Cache;

class StatsOverview extends BaseWidget
{
    protected function getStats(): array
    {
        $cacheKey = 'campus_manager_stats_' . auth()->id();
        
        return Cache::remember($cacheKey, 300, function () {
            try {
                // These models are in the tenant database, so we don't need tenant_id filtering
                $hostelCount = Hostel::count();
                $studentCount = Student::count();
                
                // REAL queries instead of placeholders
                $pendingOutPasses = OutPass::where('status', OutPassStatus::PENDING)->count();
                $pendingTickets = Ticket::whereIn('status', ['open', 'in_progress'])->count();
                $incidentsLast7d = Incident::where('opened_at', '>=', now()->subDays(7))->count();

                return [
                    Stat::make('Active Hostels', number_format($hostelCount))
                        ->description('Managed under your campuses')
                        ->descriptionIcon('heroicon-m-building-office')
                        ->color('primary'),
                    Stat::make('Resident Students', number_format($studentCount))
                        ->description('Across your hostels')
                        ->descriptionIcon('heroicon-m-users')
                        ->color('success'),
                    Stat::make('Pending Out-Passes', number_format($pendingOutPasses))
                        ->description('Awaiting approval')
                        ->descriptionIcon('heroicon-m-clock')
                        ->color($pendingOutPasses > 0 ? 'warning' : 'success'),
                    Stat::make('Open Requests', number_format($pendingTickets))
                        ->description('Maintenance requests in progress')
                        ->descriptionIcon('heroicon-m-wrench-screwdriver')
                        ->color($pendingTickets > 5 ? 'danger' : ($pendingTickets > 0 ? 'warning' : 'success')),
                    Stat::make('Recent Incidents', number_format($incidentsLast7d))
                        ->description('Last 7 days')
                        ->descriptionIcon('heroicon-m-exclamation-triangle')
                        ->color($incidentsLast7d > 5 ? 'danger' : ($incidentsLast7d > 0 ? 'warning' : 'success')),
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
                    Stat::make('Open Requests', '0')
                        ->description('Maintenance requests in progress')
                        ->descriptionIcon('heroicon-m-clock')
                        ->color('success'),
                ];
            }
        });
    }
}
