<?php

namespace App\Filament\Widgets\SuperAdmin;

use App\Support\Dashboard\KpisRepository;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Cache;

class SuperAdminKpisWidget extends BaseWidget
{
    protected function getStats(): array
    {
        $user = auth()->user();
        $isSuperAdmin = $user->hasRole('Super Admin');
        
        // Super Admin sees cross-tenant data, others see single tenant
        $tenantId = $isSuperAdmin ? null : $user->tenant_id;
        
        $repo = app(KpisRepository::class);
        
        // Cache KPIs for 5 minutes with tenant context
        $cacheKey = 'dash:super:' . ($tenantId ?? 'all');
        
        return Cache::remember($cacheKey, 300, function () use ($repo, $tenantId) {
            return [
                // 1. Total Hostels
                Stat::make('Total Hostels', $repo->totalHostels($tenantId))
                    ->description('Across tenant')
                    ->icon('heroicon-o-building-office-2')
                    ->color('primary'),
                
                // 2. Beds Utilization
                Stat::make('Beds Utilization', $repo->bedsUtilizationPercent($tenantId) . '%')
                    ->description('Occupancy rate')
                    ->icon('heroicon-o-chart-bar')
                    ->color($repo->bedsUtilizationPercent($tenantId) > 90 ? 'danger' : 'success'),
                
                // 3. Available Beds
                Stat::make('Available Beds', $repo->availableBeds($tenantId))
                    ->description('Ready for allocation')
                    ->icon('heroicon-o-check-circle')
                    ->color('warning'),
                
                // 4. OutPasses Today
                Stat::make('OutPasses Today', $repo->outPassesToday($tenantId)['total'])
                    ->description($repo->outPassesToday($tenantId)['approved'] . ' approved, ' . $repo->outPassesToday($tenantId)['pending'] . ' pending')
                    ->icon('heroicon-o-arrow-right-on-rectangle')
                    ->color('info'),
                
                // 5. Late Returns Today
                Stat::make('Late Returns Today', $repo->lateReturnsToday($tenantId))
                    ->description('Overdue returns')
                    ->icon('heroicon-o-clock')
                    ->color('danger'),
                
                // 6. Open Tickets by Priority
                Stat::make('Open Tickets', $repo->ticketsOpenByPriority($tenantId)['total'])
                    ->description('P1: ' . $repo->ticketsOpenByPriority($tenantId)['P1'] . ', P2: ' . $repo->ticketsOpenByPriority($tenantId)['P2'] . ', P3: ' . $repo->ticketsOpenByPriority($tenantId)['P3'])
                    ->icon('heroicon-o-ticket')
                    ->color('warning'),
                
                // 7. SLA Breached Tickets
                Stat::make('SLA Breached', $repo->ticketsSlaBreachedOpen($tenantId))
                    ->description('Overdue tickets')
                    ->icon('heroicon-o-exclamation-triangle')
                    ->color('danger'),
                
                // 8. Attendance Closure (7d)
                Stat::make('Attendance Closure', $repo->attendanceClosure7dPercent($tenantId) . '%')
                    ->description('Last 7 days')
                    ->icon('heroicon-o-check-badge')
                    ->color($repo->attendanceClosure7dPercent($tenantId) > 80 ? 'success' : 'warning'),
                
                // 9. Checklist On-Time (7d)
                Stat::make('Checklist On-Time', $repo->checklistOnTime7dPercent($tenantId) . '%')
                    ->description('Last 7 days')
                    ->icon('heroicon-o-clipboard-document-check')
                    ->color($repo->checklistOnTime7dPercent($tenantId) > 80 ? 'success' : 'warning'),
                
                // 10. Device Health
                Stat::make('Device Health', $repo->deviceHealth($tenantId)['active'] . '/' . $repo->deviceHealth($tenantId)['total'])
                    ->description($repo->deviceHealth($tenantId)['stale'] . ' stale devices')
                    ->icon('heroicon-o-device-phone-mobile')
                    ->color($repo->deviceHealth($tenantId)['stale'] > 0 ? 'warning' : 'success'),
            ];
        });
    }
}
