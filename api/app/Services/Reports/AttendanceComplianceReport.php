<?php

namespace App\Services\Reports;

use App\Domain\Attendance\Models\AttendanceSession;
use App\Models\Hostel;
use App\Support\HostelScope;
use Carbon\Carbon;

class AttendanceComplianceReport
{
    public static function generate(array $params): \Generator
    {
        $tenantId = auth()->user()->tenant_id;
        $fromDate = Carbon::parse($params['from_date'])->startOfDay();
        $toDate = Carbon::parse($params['to_date'])->endOfDay();
        $hostelId = $params['hostel_id'] ?? null;
        
        $hostels = Hostel::where('tenant_id', $tenantId)
            ->when($hostelId, fn($q) => $q->where('id', $hostelId))
            ->get();
            
        foreach ($hostels as $hostel) {
            $sessions = AttendanceSession::where('hostel_id', $hostel->id)
                ->whereBetween('created_at', [$fromDate, $toDate])
                ->get();
                
            $totalSessions = $sessions->count();
            $closedSessions = $sessions->whereNotNull('closed_at')->count();
            $complianceRate = $totalSessions > 0 ? round(($closedSessions / $totalSessions) * 100, 1) : 0;
            
            $avgClosureTime = $sessions->whereNotNull('closed_at')
                ->avg(function ($session) {
                    return $session->created_at->diffInHours($session->closed_at);
                });
                
            yield [
                'Hostel Name' => $hostel->name,
                'Total Sessions' => $totalSessions,
                'Closed Sessions' => $closedSessions,
                'Compliance Rate %' => $complianceRate,
                'Avg Closure Time (Hours)' => $avgClosureTime ? round($avgClosureTime, 1) : 'N/A',
                'Period' => $fromDate->format('Y-m-d') . ' to ' . $toDate->format('Y-m-d'),
            ];
        }
    }
}
