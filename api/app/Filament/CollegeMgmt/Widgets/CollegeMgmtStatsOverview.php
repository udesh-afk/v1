<?php

namespace App\Filament\CollegeMgmt\Widgets;

use App\Enums\OutPassStatus;
use App\Models\Hostel;
use App\Models\Student;
use App\Models\Domain\OutPass\OutPass;
use App\Models\RoomAllocation;
use App\Models\RoomBed;
use App\Models\Ticket;
use App\Models\Incident;
use App\Services\FeatureFlagsService;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class CollegeMgmtStatsOverview extends BaseWidget
{
    protected function getStats(): array
    {
        $cacheKey = 'college_mgmt_stats_' . auth()->id();
        
        return Cache::remember($cacheKey, 300, function () {
            try {
                // 1. Occupancy % (students / total beds) - PRD §6
                $totalBeds = RoomBed::count();
                $occupiedBeds = RoomAllocation::whereNull('ended_at')->count();
                $occupancyPercent = $totalBeds > 0 
                    ? round(($occupiedBeds / $totalBeds) * 100, 1) 
                    : 0;
                
                // 2. Approvals Median (7d) - time from request to approval - PRD §6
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
                
                // 3. Late Returns (overdue out-passes) - PRD §6
                $lateReturns = OutPass::where('status', OutPassStatus::APPROVED)
                    ->where('expected_in_date', '<', now())
                    ->whereNull('actual_in_date')
                    ->count();
                
                // 4. Ticket Aging (median days to resolution) - PRD §6
                $resolvedTickets = Ticket::where('status', 'resolved')
                    ->where('resolved_at', '>=', now()->subDays(30))
                    ->selectRaw('EXTRACT(EPOCH FROM (resolved_at - created_at)) / 86400 as age_days')
                    ->get()
                    ->pluck('age_days')
                    ->filter()
                    ->values();
                
                $medianTicketAge = $resolvedTickets->isNotEmpty() 
                    ? round($resolvedTickets->median(), 1) 
                    : 0;
                
                // 5. Fee Status Breakdown - PRD §6
                $totalStudents = Student::count();
                $feePaid = Student::where('hostel_fee_paid', true)->count();
                $feePending = Student::where('hostel_fee_paid', false)->count();
                $feePercentPaid = $totalStudents > 0 
                    ? round(($feePaid / $totalStudents) * 100, 1) 
                    : 0;
                
                // 6. Checklist Compliance (% completed today) - PRD §6
                $checklistsToday = 0;
                $checklistsCompletedToday = 0;
                $compliancePercent = 0;
                if (class_exists(\App\Domain\Checklists\Models\ChecklistInstance::class)) {
                    $checklistsToday = \App\Domain\Checklists\Models\ChecklistInstance::whereDate('created_at', today())->count();
                    $checklistsCompletedToday = \App\Domain\Checklists\Models\ChecklistInstance::whereDate('created_at', today())
                        ->where('status', 'completed')
                        ->count();
                    $compliancePercent = $checklistsToday > 0 
                        ? round(($checklistsCompletedToday / $checklistsToday) * 100, 1) 
                        : 0;
                }
                
                // 7. Sports Utilisation (if addon enabled) - PRD §6
                $sportsUtilisation = 0;
                if (class_exists(FeatureFlagsService::class) && app(FeatureFlagsService::class)->isEnabled('addon_sports')) {
                    if (class_exists(\App\Models\Booking::class)) {
                        $totalBookings = \App\Models\Booking::where('created_at', '>=', now()->subDays(30))->count();
                        $totalSlots = 30 * 4; // Example: 30 days * 4 slots/day
                        $sportsUtilisation = $totalSlots > 0 
                            ? round(($totalBookings / $totalSlots) * 100, 1) 
                            : 0;
                    }
                }
                
                // 8. Total Hostels
                $totalHostels = Hostel::count();

                // Build stats array with PRD §6 KPIs
                $stats = [
                    Stat::make('Occupancy', $occupancyPercent . '%')
                        ->description("{$occupiedBeds}/{$totalBeds} beds")
                        ->icon('heroicon-m-home')
                        ->color($occupancyPercent > 90 ? 'danger' : ($occupancyPercent > 75 ? 'warning' : 'success')),
                    
                    Stat::make('Approval Median', $medianApprovalTimeHours . 'h')
                        ->description('Last 7 days')
                        ->icon('heroicon-m-clock')
                        ->color($medianApprovalTimeHours > 24 ? 'danger' : ($medianApprovalTimeHours > 12 ? 'warning' : 'success')),
                    
                    Stat::make('Late Returns', number_format($lateReturns))
                        ->description('Overdue')
                        ->icon('heroicon-m-exclamation-triangle')
                        ->color($lateReturns > 5 ? 'danger' : ($lateReturns > 0 ? 'warning' : 'success')),
                    
                    Stat::make('Ticket Aging', $medianTicketAge . 'd')
                        ->description('Median resolution time')
                        ->icon('heroicon-m-wrench-screwdriver')
                        ->color($medianTicketAge > 7 ? 'danger' : ($medianTicketAge > 3 ? 'warning' : 'success')),
                    
                    Stat::make('Fee Status', $feePercentPaid . '%')
                        ->description("{$feePaid} paid, {$feePending} pending")
                        ->icon('heroicon-m-currency-dollar')
                        ->color($feePercentPaid < 80 ? 'danger' : ($feePercentPaid < 90 ? 'warning' : 'success')),
                    
                    Stat::make('Checklist Compliance', $compliancePercent . '%')
                        ->description('Today')
                        ->icon('heroicon-m-check-circle')
                        ->color($compliancePercent < 80 ? 'danger' : ($compliancePercent < 95 ? 'warning' : 'success')),
                ];
                
                // Add Sports Utilisation only if addon enabled
                if ($sportsUtilisation > 0 || (class_exists(FeatureFlagsService::class) && app(FeatureFlagsService::class)->isEnabled('addon_sports'))) {
                    $stats[] = Stat::make('Sports Utilisation', $sportsUtilisation . '%')
                        ->description('Last 30 days')
                        ->icon('heroicon-m-trophy')
                        ->color($sportsUtilisation < 20 ? 'warning' : 'success');
                }
                
                // Add basic counts for reference
                $stats[] = Stat::make('Total Hostels', number_format($totalHostels))
                    ->description('Managed hostels')
                    ->icon('heroicon-m-building-office')
                    ->color('primary');
                
                return $stats;
            } catch (\Exception $e) {
                // Return safe defaults if any error occurs
                return [
                    Stat::make('Total Students', '0')
                        ->description('Current occupancy')
                        ->descriptionIcon('heroicon-m-users')
                        ->color('gray'),
                    
                    Stat::make('Total Hostels', '0')
                        ->description('Managed hostels')
                        ->descriptionIcon('heroicon-m-building-office')
                        ->color('gray'),
                    
                    Stat::make('System Status', 'Loading...')
                        ->description('Please refresh')
                        ->descriptionIcon('heroicon-m-arrow-path')
                        ->color('warning'),
                ];
            }
        });
    }
}

