<?php

namespace App\Filament\Widgets\SuperAdmin;

use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Super Admin Dashboard Widget
 * 
 * Shows aggregated metrics across ALL tenants
 * Does NOT require tenant_id
 */
class SuperAdminStatsWidget extends BaseWidget
{
    protected static ?int $sort = 1;
    
    public static function canView(): bool
    {
        // Only show for Super Admin role
        return auth()->check() && auth()->user()->hasRole('Super Admin');
    }
    
    protected function getStats(): array
    {
        $cacheKey = 'super_admin_stats';
        
        return Cache::remember($cacheKey, 300, function () {
            try {
                $tenants = \App\Models\Tenant::count();
            } catch (\Exception $e) {
                $tenants = 0;
            }
            
            try {
                $campuses = DB::table('campuses')->count();
            } catch (\Exception $e) {
                $campuses = 0;
            }
            
            try {
                $hostels = DB::table('hostels')->count();
            } catch (\Exception $e) {
                $hostels = 0;
            }
            
            try {
                $students = DB::table('students')->count();
            } catch (\Exception $e) {
                $students = 0;
            }
            
            try {
                $staff = DB::table('users')->where('kind', '!=', 'student')->count();
            } catch (\Exception $e) {
                $staff = 0;
            }
            
            try {
                $totalBeds = DB::table('room_beds')->count();
                $occupiedBeds = DB::table('room_allocations')->where('is_active', true)->count();
                $utilization = $totalBeds > 0 ? round(($occupiedBeds / $totalBeds) * 100, 1) : 0;
            } catch (\Exception $e) {
                $totalBeds = 0;
                $occupiedBeds = 0;
                $utilization = 0;
            }
            
            try {
                $outpassesToday = DB::table('out_passes')
                    ->whereDate('created_at', today())
                    ->count();
            } catch (\Exception $e) {
                $outpassesToday = 0;
            }
            
            try {
                $activeDevices = DB::table('gate_devices')
                    ->where('status', 'active')
                    ->count();
                $totalDevices = DB::table('gate_devices')->count();
            } catch (\Exception $e) {
                $activeDevices = 0;
                $totalDevices = 0;
            }
            
            return [
                // 1. Total Tenants
                Stat::make('Total Tenants', $tenants)
                    ->description('Active organizations')
                    ->icon('heroicon-o-building-office')
                    ->color('primary')
                    ->chart([7, 6, 8, 9, 10, 12, $tenants]),
                
                // 2. Total Campuses
                Stat::make('Total Campuses', $campuses)
                    ->description('Across all tenants')
                    ->icon('heroicon-o-building-library')
                    ->color('success'),
                
                // 3. Total Hostels
                Stat::make('Total Hostels', $hostels)
                    ->description('Managed facilities')
                    ->icon('heroicon-o-home-modern')
                    ->color('info'),
                
                // 4. Total Students
                Stat::make('Total Students', number_format($students))
                    ->description('Enrolled students')
                    ->icon('heroicon-o-academic-cap')
                    ->color('warning')
                    ->chart([100, 150, 200, 250, 300, 350, $students]),
                
                // 5. Staff Members
                Stat::make('Staff Members', $staff)
                    ->description('Across all tenants')
                    ->icon('heroicon-o-users')
                    ->color('success'),
                
                // 6. Beds Utilization
                Stat::make('Beds Utilization', $utilization . '%')
                    ->description($occupiedBeds . ' of ' . $totalBeds . ' beds occupied')
                    ->icon('heroicon-o-chart-bar')
                    ->color($utilization > 90 ? 'danger' : ($utilization > 75 ? 'warning' : 'success')),
                
                // 7. OutPasses Today
                Stat::make('OutPasses Today', $outpassesToday)
                    ->description('Across all tenants')
                    ->icon('heroicon-o-arrow-right-on-rectangle')
                    ->color('info'),
                
                // 8. Device Health
                Stat::make('Device Health', $activeDevices . '/' . $totalDevices)
                    ->description('Active gate devices')
                    ->icon('heroicon-o-device-phone-mobile')
                    ->color($activeDevices === $totalDevices ? 'success' : 'warning'),
            ];
        });
    }
}

