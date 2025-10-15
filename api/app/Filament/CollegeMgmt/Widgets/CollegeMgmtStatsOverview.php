<?php

namespace App\Filament\CollegeMgmt\Widgets;

use App\Models\Hostel;
use App\Models\Student;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\DB;

class CollegeMgmtStatsOverview extends BaseWidget
{
    protected function getStats(): array
    {
        try {
            // 1. Total Students
            $totalStudents = Student::count();
            
            // 2. Total Hostels
            $totalHostels = Hostel::count();
            
            // 3. Total Rooms & Occupancy
            $roomStats = DB::table('rooms')
                ->selectRaw('COUNT(*) as total_rooms, SUM(capacity) as total_capacity')
                ->first();
            $totalRooms = $roomStats->total_rooms ?? 0;
            $occupancyPercent = $roomStats->total_capacity > 0 
                ? round(($totalStudents / $roomStats->total_capacity) * 100, 1) 
                : 0;
            
            // 4. Pending Outpasses
            $pendingOutpasses = DB::table('out_passes')
                ->where('status', 'Pending')
                ->count();
            
            // 5. Today's Gate Entries
            $todayEntries = DB::table('gate_entries')
                ->whereDate('occurred_at', today())
                ->count();
            
            // 6. Active Visitors
            $activeVisitors = DB::table('guest_visits')
                ->where('status', 'allowed')
                ->whereDate('visiting_date', today())
                ->count();
            
            // 7. Open Tickets
            $openTickets = DB::table('tickets')
                ->whereIn('status', ['open', 'in_progress'])
                ->count();
            
            // 8. Attendance Completion
            $attendanceToday = DB::table('attendance_logs')
                ->whereDate('created_at', today())
                ->count();
            $attendanceCompletion = $totalRooms > 0 
                ? round(($attendanceToday / $totalRooms) * 100, 0) 
                : 0;
            
            // 9. Laundry Requests
            $laundryRequests = DB::table('laundry_requests')
                ->whereIn('status', ['pending', 'in_progress'])
                ->count();
            
            // 10. Recent Incidents (Last 7 days)
            $recentIncidents = DB::table('incidents')
                ->where('opened_at', '>=', now()->subDays(7))
                ->count();

            return [
                Stat::make('Total Students', number_format($totalStudents))
                    ->description('Current occupancy')
                    ->descriptionIcon('heroicon-m-users')
                    ->color('success')
                    ->chart([7, 12, 18, 15, 22, 28, $totalStudents]),
                
                Stat::make('Total Hostels', number_format($totalHostels))
                    ->description('Managed hostels')
                    ->descriptionIcon('heroicon-m-building-office')
                    ->color('primary'),
                
                Stat::make('Rooms & Occupancy', number_format($totalRooms) . ' rooms')
                    ->description($occupancyPercent . '% occupied')
                    ->descriptionIcon('heroicon-m-home')
                    ->color($occupancyPercent > 90 ? 'danger' : ($occupancyPercent > 75 ? 'warning' : 'success')),
                
                Stat::make('Pending Outpasses', number_format($pendingOutpasses))
                    ->description('Awaiting approval')
                    ->descriptionIcon('heroicon-m-document-text')
                    ->color($pendingOutpasses > 10 ? 'warning' : 'success'),
                
                Stat::make("Today's Gate Entries", number_format($todayEntries))
                    ->description('IN/OUT movements')
                    ->descriptionIcon('heroicon-m-arrow-right-on-rectangle')
                    ->color('info'),
                
                Stat::make('Active Visitors', number_format($activeVisitors))
                    ->description('Currently in hostel')
                    ->descriptionIcon('heroicon-m-user-group')
                    ->color($activeVisitors > 0 ? 'warning' : 'success'),
                
                Stat::make('Open Tickets', number_format($openTickets))
                    ->description('Maintenance requests')
                    ->descriptionIcon('heroicon-m-wrench-screwdriver')
                    ->color($openTickets > 5 ? 'danger' : 'success'),
                
                Stat::make('Attendance Today', $attendanceCompletion . '%')
                    ->description('Completion rate')
                    ->descriptionIcon('heroicon-m-check-circle')
                    ->color($attendanceCompletion < 50 ? 'danger' : ($attendanceCompletion < 80 ? 'warning' : 'success')),
                
                Stat::make('Laundry Requests', number_format($laundryRequests))
                    ->description('Pending/Active')
                    ->descriptionIcon('heroicon-m-sparkles')
                    ->color('info'),
                
                Stat::make('Recent Incidents', number_format($recentIncidents))
                    ->description('Last 7 days')
                    ->descriptionIcon('heroicon-m-exclamation-triangle')
                    ->color($recentIncidents > 5 ? 'danger' : ($recentIncidents > 0 ? 'warning' : 'success')),
            ];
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
    }
}

