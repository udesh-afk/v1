<?php

namespace App\Filament\Rector\Widgets;

use App\Enums\OutPassStatus;
use App\Models\Hostel;
use App\Models\Student;
use App\Models\Domain\OutPass\OutPass;
use App\Models\Incident;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class RectorStatsOverview extends BaseWidget
{
    protected function getStats(): array
    {
        $cacheKey = 'rector_stats_' . auth()->id();
        
        return Cache::remember($cacheKey, 300, function () {
            try {
                $hostelCount = Hostel::count();
                $studentCount = Student::count();
                
                // REAL queries instead of placeholders
                // Pending approvals (recent - last 7 days)
                $pendingApprovals = OutPass::where('status', OutPassStatus::PENDING)
                    ->where('created_at', '>=', now()->subDays(7))
                    ->count();
                
                // Approvals median (7d) - time from request to approval
                $approvalsLast7d = OutPass::where('status', OutPassStatus::APPROVED)
                    ->where('decided_at', '>=', now()->subDays(7))
                    ->selectRaw('EXTRACT(EPOCH FROM (decided_at - created_at)) as approval_time')
                    ->get()
                    ->pluck('approval_time')
                    ->filter()
                    ->values();
                
                $medianApprovalTimeHours = $approvalsLast7d->isNotEmpty() 
                    ? round($approvalsLast7d->median() / 3600, 1) 
                    : 0;
                
                // Late returns (overdue out-passes)
                $lateReturns = OutPass::where('status', OutPassStatus::APPROVED)
                    ->where('expected_in_date', '<', now())
                    ->whereNull('actual_in_date')
                    ->count();
                
                // Recent incidents (last 7 days)
                $incidentsLast7d = Incident::where('opened_at', '>=', now()->subDays(7))->count();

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
                    Stat::make('Approval Median', $medianApprovalTimeHours . 'h')
                        ->description('Last 7 days')
                        ->descriptionIcon('heroicon-m-chart-bar')
                        ->color($medianApprovalTimeHours > 24 ? 'danger' : ($medianApprovalTimeHours > 12 ? 'warning' : 'success')),
                    Stat::make('Late Returns', number_format($lateReturns))
                        ->description('Overdue')
                        ->descriptionIcon('heroicon-m-exclamation-triangle')
                        ->color($lateReturns > 5 ? 'danger' : ($lateReturns > 0 ? 'warning' : 'success')),
                    Stat::make('Recent Incidents', number_format($incidentsLast7d))
                        ->description('Last 7 days')
                        ->descriptionIcon('heroicon-m-bell')
                        ->color($incidentsLast7d > 5 ? 'danger' : ($incidentsLast7d > 0 ? 'warning' : 'success')),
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
        });
    }
}

