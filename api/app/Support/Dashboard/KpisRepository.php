<?php

namespace App\Support\Dashboard;

use App\Domain\Attendance\Models\AttendanceSession;
use App\Domain\Checklists\Models\ChecklistInstance;
use App\Domain\Gate\Models\GateDevice;
use App\Domain\Gate\Models\GateEntry;
use App\Models\Domain\OutPass\OutPass;
use App\Models\RoomAllocation;
use App\Models\RoomBed;
use App\Models\Ticket;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class KpisRepository
{
    public function occupancy(int $tenantId, array $hostelIds = []): array
    {
        $cacheKey = 'dash:occ:' . $tenantId . ':' . md5(json_encode($hostelIds));
        
        return Cache::remember($cacheKey, 300, function () use ($tenantId, $hostelIds) {
            $bedsQuery = RoomBed::query()
                ->where('tenant_id', $tenantId);

            if (!empty($hostelIds)) {
                $bedsQuery->whereIn('hostel_id', $hostelIds);
            }

            $totalBeds = $bedsQuery->count();

            $occupiedQuery = RoomAllocation::query()
                ->where('tenant_id', $tenantId)
                ->where('is_active', true);

            if (!empty($hostelIds)) {
                $occupiedQuery->whereIn('hostel_id', $hostelIds);
            }

            $occupied = $occupiedQuery->count();
            $available = max(0, $totalBeds - $occupied);
            $utilization = $totalBeds > 0 ? round(($occupied / $totalBeds) * 100, 1) : 0;

            return [
                'total' => $totalBeds,
                'occupied' => $occupied,
                'available' => $available,
                'utilization' => $utilization,
            ];
        });
    }

    public function outPassDailyCounts(int $tenantId, int $days = 14, array $hostelIds = []): array
    {
        $cacheKey = 'dash:outpass:' . $tenantId . ':' . $days . ':' . md5(json_encode($hostelIds));
        
        return Cache::remember($cacheKey, 300, function () use ($tenantId, $days, $hostelIds) {
            $dates = DateRange::lastNDays($days);
            $startDate = Carbon::parse($dates[0]);
            $endDate = Carbon::parse($dates[count($dates) - 1]);

            $query = OutPass::query()
                ->where('tenant_id', $tenantId)
                ->where('status', 'approved')
                ->whereBetween(DB::raw('DATE(requested_at)'), [$startDate, $endDate]);

            if (!empty($hostelIds)) {
                $query->whereIn('hostel_id', $hostelIds);
            }

            $counts = $query
                ->select(DB::raw('DATE(requested_at) as date'), DB::raw('COUNT(*) as count'))
                ->groupBy('date')
                ->pluck('count', 'date')
                ->toArray();

            $data = [];
            foreach ($dates as $date) {
                $data[$date] = $counts[$date] ?? 0;
            }

            return $data;
        });
    }

    public function lateReturnSplit(int $tenantId, int $days = 7, array $hostelIds = []): array
    {
        $cacheKey = 'dash:late:' . $tenantId . ':' . $days . ':' . md5(json_encode($hostelIds));
        
        return Cache::remember($cacheKey, 300, function () use ($tenantId, $days, $hostelIds) {
            $startDate = Carbon::today()->subDays($days - 1);

            $query = GateEntry::query()
                ->where('tenant_id', $tenantId)
                ->where('direction', 'in')
                ->where('created_at', '>=', $startDate);

            if (!empty($hostelIds)) {
                $query->whereIn('hostel_id', $hostelIds);
            }

            $total = $query->count();
            $late = $query->where('late_minutes', '>', 0)->count();
            $onTime = $total - $late;

            return [
                'on_time' => $onTime,
                'late' => $late,
            ];
        });
    }

    public function attendanceCompliance(int $tenantId, int $days = 7, array $hostelIds = []): array
    {
        $cacheKey = 'dash:att:' . $tenantId . ':' . $days . ':' . md5(json_encode($hostelIds));
        
        return Cache::remember($cacheKey, 300, function () use ($tenantId, $days, $hostelIds) {
            $dates = DateRange::lastNDays($days);
            $data = [];

            foreach ($dates as $date) {
                $sessionsQuery = AttendanceSession::query()
                    ->where('tenant_id', $tenantId)
                    ->whereDate('scheduled_at', $date);

                if (!empty($hostelIds)) {
                    $sessionsQuery->whereIn('hostel_id', $hostelIds);
                }

                $totalSessions = $sessionsQuery->count();
                $closedSessions = $sessionsQuery->where('status', 'closed')->count();

                $compliance = $totalSessions > 0 ? round(($closedSessions / $totalSessions) * 100, 1) : 0;
                $data[$date] = $compliance;
            }

            return $data;
        });
    }

    public function checklistCompletionByRole(int $tenantId, Carbon $date, array $hostelIds = []): array
    {
        $cacheKey = 'dash:checklist:' . $tenantId . ':' . $date->toDateString() . ':' . md5(json_encode($hostelIds));
        
        return Cache::remember($cacheKey, 300, function () use ($tenantId, $date, $hostelIds) {
            $query = ChecklistInstance::query()
                ->where('tenant_id', $tenantId)
                ->whereDate('date', $date);

            if (!empty($hostelIds)) {
                $query->whereIn('hostel_id', $hostelIds);
            }

            $instances = $query->get();
            
            $roleStats = [];
            
            foreach (['Warden', 'HK Supervisor', 'RM Supervisor'] as $role) {
                $roleInstances = $instances->filter(function ($instance) use ($role) {
                    // Simplified: assume we can determine role from template or metadata
                    return true; // For now, group all together
                });
                
                $total = $roleInstances->count();
                $approved = $roleInstances->where('status', 'approved')->count();
                
                $completion = $total > 0 ? round(($approved / $total) * 100, 1) : 0;
                $roleStats[$role] = $completion;
            }

            return $roleStats;
        });
    }

    public function ticketSlaSplit(int $tenantId, array $hostelIds = []): array
    {
        $cacheKey = 'dash:tickets:' . $tenantId . ':' . md5(json_encode($hostelIds));
        
        return Cache::remember($cacheKey, 300, function () use ($tenantId, $hostelIds) {
            $query = Ticket::query()
                ->where('tenant_id', $tenantId)
                ->where('status', 'open');

            if (!empty($hostelIds)) {
                $query->whereIn('hostel_id', $hostelIds);
            }

            $tickets = $query->get();
            
            $onTime = 0;
            $breached = 0;
            $now = Carbon::now();

            foreach ($tickets as $ticket) {
                $age = $ticket->created_at->diffInHours($now);
                
                // Simple SLA: 4h for first response
                if ($age <= 4) {
                    $onTime++;
                } else {
                    $breached++;
                }
            }

            return [
                'on_time' => $onTime,
                'breached' => $breached,
            ];
        });
    }

    public function devicesHealth(int $tenantId, array $hostelIds = []): array
    {
        $cacheKey = 'dash:devices:' . $tenantId . ':' . md5(json_encode($hostelIds));
        
        return Cache::remember($cacheKey, 60, function () use ($tenantId, $hostelIds) {
            $query = GateDevice::query()
                ->where('tenant_id', $tenantId);

            if (!empty($hostelIds)) {
                $query->whereIn('hostel_id', $hostelIds);
            }

            $total = $query->count();
            $tenMinutesAgo = Carbon::now()->subMinutes(10);
            
            $active = $query->where('is_active', true)
                ->where('last_seen_at', '>=', $tenMinutesAgo)
                ->count();
            
            $stale = $total - $active;

            return [
                'total' => $total,
                'active' => $active,
                'stale' => $stale,
            ];
        });
    }
}

