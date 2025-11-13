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
    public function occupancy(int|null $tenantId, array $hostelIds = []): array
    {
        $cacheKey = 'dash:occ:' . ($tenantId ?? 'all') . ':' . md5(json_encode($hostelIds));
        
        return Cache::remember($cacheKey, 300, function () use ($tenantId, $hostelIds) {
            // Handle Super Admin cross-tenant queries (null tenant_id)
            if ($tenantId === null) {
                $bedsQuery = RoomBed::query();
                if (!empty($hostelIds)) {
                    $bedsQuery->whereIn('hostel_id', $hostelIds);
                }
                $totalBeds = $bedsQuery->count();

                $occupiedQuery = RoomAllocation::query()->where('is_active', true);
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
            }
            
            // Single tenant query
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
                $closedSessions = (clone $sessionsQuery)
                    ->whereIn('status', ['closed', 'completed'])
                    ->count();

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

    // Super Admin KPIs
<<<<<<< HEAD
    public function totalHostels(?string $tenantId): int
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function totalHostels(string|int|null $tenantId): int
>>>>>>> upstream/main
    {
        if ($tenantId === null) {
            // Cross-tenant aggregation
            $total = 0;
            \Tenancy::all()->each(function ($tenant) use (&$total) {
                $tenant->run(function () use (&$total) {
                    $total += \App\Models\Hostel::count();
                });
            });
            return $total;
        }
        return \App\Models\Hostel::where('tenant_id', $tenantId)->count();
    }

<<<<<<< HEAD
    public function bedsUtilizationPercent(?string $tenantId): float
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function bedsUtilizationPercent(string|int|null $tenantId): float
>>>>>>> upstream/main
    {
        if ($tenantId === null) {
            // Cross-tenant aggregation
            $totalOccupied = 0;
            $totalBeds = 0;
            \Tenancy::all()->each(function ($tenant) use (&$totalOccupied, &$totalBeds) {
                $tenant->run(function () use (&$totalOccupied, &$totalBeds) {
                    $occupancy = $this->occupancy(null);
                    $totalOccupied += $occupancy['occupied'];
                    $totalBeds += $occupancy['total'];
                });
            });
            return $totalBeds > 0 ? round(($totalOccupied / $totalBeds) * 100, 1) : 0;
        }
        $occupancy = $this->occupancy($tenantId);
        return $occupancy['utilization'];
    }

<<<<<<< HEAD
    public function availableBeds(?string $tenantId): int
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function availableBeds(string|int|null $tenantId): int
>>>>>>> upstream/main
    {
        if ($tenantId === null) {
            // Cross-tenant aggregation
            $total = 0;
            \Tenancy::all()->each(function ($tenant) use (&$total) {
                $tenant->run(function () use (&$total) {
                    $occupancy = $this->occupancy(null);
                    $total += $occupancy['available'];
                });
            });
            return $total;
        }
        $occupancy = $this->occupancy($tenantId);
        return $occupancy['available'];
    }

<<<<<<< HEAD
    public function outPassesToday(?string $tenantId): array
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function outPassesToday(string|int|null $tenantId): array
>>>>>>> upstream/main
    {
        $today = now()->startOfDay();
        $tomorrow = now()->addDay()->startOfDay();
        
        if ($tenantId === null) {
            // Cross-tenant aggregation
            $total = $approved = $pending = 0;
            \Tenancy::all()->each(function ($tenant) use (&$total, &$approved, &$pending, $today, $tomorrow) {
                $tenant->run(function () use (&$total, &$approved, &$pending, $today, $tomorrow) {
                    $total += OutPass::whereBetween('created_at', [$today, $tomorrow])->count();
                    $approved += OutPass::whereBetween('created_at', [$today, $tomorrow])->where('status', 'approved')->count();
                    $pending += OutPass::whereBetween('created_at', [$today, $tomorrow])->where('status', 'pending')->count();
                });
            });
            return ['total' => $total, 'approved' => $approved, 'pending' => $pending];
        }
        
        $total = OutPass::where('tenant_id', $tenantId)
            ->whereBetween('created_at', [$today, $tomorrow])
            ->count();
            
        $approved = OutPass::where('tenant_id', $tenantId)
            ->whereBetween('created_at', [$today, $tomorrow])
            ->where('status', 'approved')
            ->count();
            
        $pending = OutPass::where('tenant_id', $tenantId)
            ->whereBetween('created_at', [$today, $tomorrow])
            ->where('status', 'pending')
            ->count();
            
        return [
            'total' => $total,
            'approved' => $approved,
            'pending' => $pending,
        ];
    }

<<<<<<< HEAD
    public function lateReturnsToday(?string $tenantId): int
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function lateReturnsToday(string|int|null $tenantId): int
>>>>>>> upstream/main
    {
        $today = now()->startOfDay();
        $tomorrow = now()->addDay()->startOfDay();
        
        if ($tenantId === null) {
            $total = 0;
            \Tenancy::all()->each(function ($tenant) use (&$total, $today, $tomorrow) {
                $tenant->run(function () use (&$total, $today, $tomorrow) {
                    $total += OutPass::whereBetween('created_at', [$today, $tomorrow])
                        ->where('status', 'approved')
                        ->where('expected_return', '<', now())
                        ->whereNull('returned_at')
                        ->count();
                });
            });
            return $total;
        }
        
        return OutPass::where('tenant_id', $tenantId)
            ->whereBetween('created_at', [$today, $tomorrow])
            ->where('status', 'approved')
            ->where('expected_return', '<', now())
            ->whereNull('returned_at')
            ->count();
    }

<<<<<<< HEAD
    public function ticketsOpenByPriority(?string $tenantId): array
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function ticketsOpenByPriority(string|int|null $tenantId): array
>>>>>>> upstream/main
    {
        if ($tenantId === null) {
            $p1 = $p2 = $p3 = 0;
            \Tenancy::all()->each(function ($tenant) use (&$p1, &$p2, &$p3) {
                $tenant->run(function () use (&$p1, &$p2, &$p3) {
                    $p1 += Ticket::where('status', 'open')->where('priority', 'P1')->count();
                    $p2 += Ticket::where('status', 'open')->where('priority', 'P2')->count();
                    $p3 += Ticket::where('status', 'open')->where('priority', 'P3')->count();
                });
            });
            return ['P1' => $p1, 'P2' => $p2, 'P3' => $p3, 'total' => $p1 + $p2 + $p3];
        }
        
        $p1 = Ticket::where('tenant_id', $tenantId)
            ->where('status', 'open')
            ->where('priority', 'P1')
            ->count();
            
        $p2 = Ticket::where('tenant_id', $tenantId)
            ->where('status', 'open')
            ->where('priority', 'P2')
            ->count();
            
        $p3 = Ticket::where('tenant_id', $tenantId)
            ->where('status', 'open')
            ->where('priority', 'P3')
            ->count();
            
        return [
            'P1' => $p1,
            'P2' => $p2,
            'P3' => $p3,
            'total' => $p1 + $p2 + $p3,
        ];
    }

<<<<<<< HEAD
    public function ticketsSlaBreachedOpen(?string $tenantId): int
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function ticketsSlaBreachedOpen(string|int|null $tenantId): int
>>>>>>> upstream/main
    {
        if ($tenantId === null) {
            $total = 0;
            \Tenancy::all()->each(function ($tenant) use (&$total) {
                $tenant->run(function () use (&$total) {
                    $total += Ticket::where('status', 'open')->where('sla_deadline', '<', now())->count();
                });
            });
            return $total;
        }
        
        return Ticket::where('tenant_id', $tenantId)
            ->where('status', 'open')
            ->where('sla_deadline', '<', now())
            ->count();
    }

<<<<<<< HEAD
    public function attendanceClosure7dPercent(?string $tenantId): float
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function attendanceClosure7dPercent(string|int|null $tenantId): float
>>>>>>> upstream/main
    {
        $sevenDaysAgo = now()->subDays(7)->startOfDay();
        
        if ($tenantId === null) {
            $totalSessions = $closedSessions = 0;
            \Tenancy::all()->each(function ($tenant) use (&$totalSessions, &$closedSessions, $sevenDaysAgo) {
                $tenant->run(function () use (&$totalSessions, &$closedSessions, $sevenDaysAgo) {
                    $totalSessions += AttendanceSession::where('created_at', '>=', $sevenDaysAgo)->count();
                    $closedSessions += AttendanceSession::where('created_at', '>=', $sevenDaysAgo)
                        ->whereIn('status', ['closed', 'completed'])
                        ->whereNotNull('completed_at')
                        ->count();
                });
            });
            return $totalSessions > 0 ? round(($closedSessions / $totalSessions) * 100, 1) : 0;
        }
        
        $totalSessions = AttendanceSession::where('tenant_id', $tenantId)
            ->where('created_at', '>=', $sevenDaysAgo)
            ->count();
            
        $closedSessions = AttendanceSession::where('tenant_id', $tenantId)
            ->where('created_at', '>=', $sevenDaysAgo)
            ->whereIn('status', ['closed', 'completed'])
            ->whereNotNull('completed_at')
            ->count();
            
        return $totalSessions > 0 ? round(($closedSessions / $totalSessions) * 100, 1) : 0;
    }

<<<<<<< HEAD
    public function checklistOnTime7dPercent(?string $tenantId): float
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function checklistOnTime7dPercent(string|int|null $tenantId): float
>>>>>>> upstream/main
    {
        $sevenDaysAgo = now()->subDays(7)->startOfDay();
        
        if ($tenantId === null) {
            $totalInstances = $onTimeInstances = 0;
            \Tenancy::all()->each(function ($tenant) use (&$totalInstances, &$onTimeInstances, $sevenDaysAgo) {
                $tenant->run(function () use (&$totalInstances, &$onTimeInstances, $sevenDaysAgo) {
                    $totalInstances += ChecklistInstance::where('created_at', '>=', $sevenDaysAgo)->count();
                    $onTimeInstances += ChecklistInstance::where('created_at', '>=', $sevenDaysAgo)
                        ->where('completed_at', '<=', DB::raw('due_at'))
                        ->count();
                });
            });
            return $totalInstances > 0 ? round(($onTimeInstances / $totalInstances) * 100, 1) : 0;
        }
        
        $totalInstances = ChecklistInstance::where('tenant_id', $tenantId)
            ->where('created_at', '>=', $sevenDaysAgo)
            ->count();
            
        $onTimeInstances = ChecklistInstance::where('tenant_id', $tenantId)
            ->where('created_at', '>=', $sevenDaysAgo)
            ->where('completed_at', '<=', DB::raw('due_at'))
            ->count();
            
        return $totalInstances > 0 ? round(($onTimeInstances / $totalInstances) * 100, 1) : 0;
    }

<<<<<<< HEAD
    public function deviceHealth(?string $tenantId): array
=======
    /**
     * @param  string|int|null  $tenantId
     */
    public function deviceHealth(string|int|null $tenantId): array
>>>>>>> upstream/main
    {
        if ($tenantId === null) {
            $total = $active = 0;
            \Tenancy::all()->each(function ($tenant) use (&$total, &$active) {
                $tenant->run(function () use (&$total, &$active) {
                    $count = GateDevice::count();
                    $total += $count;
                    $active += GateDevice::where('last_seen_at', '>', now()->subMinutes(10))->count();
                });
            });
            return ['total' => $total, 'active' => $active, 'stale' => $total - $active];
        }
        
        $total = GateDevice::where('tenant_id', $tenantId)->count();
        $active = GateDevice::where('tenant_id', $tenantId)
            ->where('last_seen_at', '>', now()->subMinutes(10))
            ->count();
        $stale = $total - $active;
        
        return [
            'total' => $total,
            'active' => $active,
            'stale' => $stale,
        ];
    }

<<<<<<< HEAD
    public function attendanceClosure7dTrend(?string $tenantId): array
=======
    /**
     * @param  string|int  $tenantId
     */
    public function attendanceClosure7dTrend(string|int $tenantId): array
>>>>>>> upstream/main
    {
        $dates = [];
        $percentages = [];
        
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->startOfDay();
            $nextDate = $date->copy()->addDay();
            
            if ($tenantId === null) {
                $totalSessions = $closedSessions = 0;
                \Tenancy::all()->each(function ($tenant) use (&$totalSessions, &$closedSessions, $date, $nextDate) {
                    $tenant->run(function () use (&$totalSessions, &$closedSessions, $date, $nextDate) {
                        $totalSessions += AttendanceSession::whereBetween('created_at', [$date, $nextDate])->count();
                        $closedSessions += AttendanceSession::whereBetween('created_at', [$date, $nextDate])
                            ->whereIn('status', ['closed', 'completed'])
                            ->whereNotNull('completed_at')
                            ->count();
                    });
                });
            } else {
                $totalSessions = AttendanceSession::where('tenant_id', $tenantId)
                    ->whereBetween('created_at', [$date, $nextDate])
                    ->count();
                    
                $closedSessions = AttendanceSession::where('tenant_id', $tenantId)
                    ->whereBetween('created_at', [$date, $nextDate])
                    ->whereIn('status', ['closed', 'completed'])
                    ->whereNotNull('completed_at')
                    ->count();
            }

            $percentage = $totalSessions > 0 ? round(($closedSessions / $totalSessions) * 100, 1) : 0;
            
            $dates[] = $date->format('M j');
            $percentages[] = $percentage;
        }
        
        return [
            'dates' => $dates,
            'percentages' => $percentages,
        ];
    }
}

