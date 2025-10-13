<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Domain\OutPass\OutPass;
use App\Models\Incident;
use App\Models\Hostel;
use App\Models\Student;
use App\Models\GateEntry;
use App\Models\RoomAllocation;
use App\Models\RoomBed;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class RectorDashboardController extends Controller
{
    /**
     * Get executive dashboard metrics across all campuses
     * Aggregates: occupancy, pending approvals, incidents, late returns
     * 
     * @policy: RectorPolicy@viewDashboard
     * @tenant-scope: Campus-wide aggregation within tenant
     */
    public function dashboard(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Unauthorized',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access dashboard metrics.',
            ], Response::HTTP_FORBIDDEN);
        }

        $tenantId = $user->tenant_id;

        $metrics = [
            'occupancy' => $this->calculateOccupancy($tenantId),
            'pending_approvals' => $this->getPendingApprovals($tenantId),
            'incidents_today' => $this->getIncidentsToday($tenantId),
            'late_returns_today' => $this->getLateReturnsToday($tenantId),
            'late_returns_7d' => $this->getLateReturns7d($tenantId),
            'auto_expired_24h' => $this->getAutoExpired24h($tenantId),
            'hostels_summary' => $this->getHostelsSummary($tenantId),
        ];

        return response()->json(['data' => $metrics]);
    }

    /**
     * Get approval queue for rector (all pending out-passes)
     * 
     * @policy: RectorPolicy@viewApprovals
     * @tenant-scope: Campus-wide within tenant
     */
    public function approvalQueue(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Unauthorized',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access approval queue.',
            ], Response::HTTP_FORBIDDEN);
        }

        $tenantId = $user->tenant_id;

        $query = OutPass::query()
            ->where('tenant_id', $tenantId)
            ->where('status', 'pending')
            ->with(['student.user', 'hostel'])
            ->orderBy('requested_at', 'asc');

        // Filters
        if ($request->filled('hostel_id')) {
            $query->where('hostel_id', $request->integer('hostel_id'));
        }

        if ($request->filled('reason')) {
            $query->where('reason', $request->string('reason'));
        }

        if ($request->filled('overnight')) {
            $query->where('overnight', $request->boolean('overnight'));
        }

        $approvals = $query->paginate($request->integer('per_page', 20));

        // Transform to mobile-friendly format
        $approvals->getCollection()->transform(function ($outpass) {
            $hoursPending = now()->diffInHours($outpass->requested_at);
            $room = $outpass->student->currentAllocation?->bed?->room ?? null;
            $roomLabel = $room ? ($room->block_code ?? 'A') . '-' . ($room->floor_code ?? '1') . $room->number : 'N/A';

            return [
                'id' => $outpass->id,
                'student_id' => $outpass->student_id,
                'student_name' => $outpass->student->user->name ?? 'Unknown',
                'student_room' => $roomLabel,
                'hostel_id' => $outpass->hostel_id,
                'hostel_name' => $outpass->hostel->name ?? 'Unknown',
                'reason' => $outpass->reason->value,
                'overnight' => $outpass->overnight,
                'requested_at' => $outpass->requested_at->toIso8601String(),
                'valid_until' => $outpass->valid_until->toIso8601String(),
                'note' => $outpass->note,
                'hours_pending' => $hoursPending,
            ];
        });

        return response()->json($approvals);
    }

    /**
     * Get incidents timeline with filters
     * 
     * @policy: RectorPolicy@viewIncidents
     * @tenant-scope: Campus-wide within tenant
     */
    public function incidents(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Unauthorized',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access incidents.',
            ], Response::HTTP_FORBIDDEN);
        }

        $tenantId = $user->tenant_id;

        $query = Incident::query()
            ->where('tenant_id', $tenantId)
            ->with(['hostel', 'student.user', 'opener', 'closer'])
            ->orderBy('opened_at', 'desc');

        // Filters
        if ($request->filled('hostel_id')) {
            $query->where('hostel_id', $request->integer('hostel_id'));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        $incidents = $query->paginate($request->integer('per_page', 20));

        // Transform to mobile-friendly format
        $incidents->getCollection()->transform(function ($incident) {
            return [
                'id' => $incident->id,
                'type' => $incident->type->value,
                'status' => $incident->status->value,
                'hostel_id' => $incident->hostel_id,
                'hostel_name' => $incident->hostel->name ?? 'Unknown',
                'student_id' => $incident->student_id,
                'student_name' => $incident->student?->user->name ?? null,
                'description' => $incident->description,
                'opened_at' => $incident->opened_at->toIso8601String(),
                'closed_at' => $incident->closed_at?->toIso8601String(),
            ];
        });

        return response()->json($incidents);
    }

    /**
     * Get hostel health and compliance metrics
     */
    public function hostelHealth(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Unauthorized',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access hostel health.',
            ], Response::HTTP_FORBIDDEN);
        }

        $tenantId = $user->tenant_id;

        $hostels = Hostel::where('tenant_id', $tenantId)->get();

        $healthData = $hostels->map(function ($hostel) {
            $openIncidents = Incident::where('hostel_id', $hostel->id)
                ->where('status', 'open')
                ->count();

            return [
                'hostel_id' => $hostel->id,
                'hostel_name' => $hostel->name,
                'open_incidents' => $openIncidents,
                'maintenance_pending' => 0, // TODO: Implement when maintenance module exists
                'last_inspection' => null, // TODO: Implement when inspection module exists
            ];
        });

        return response()->json(['data' => $healthData]);
    }

    /**
     * Get analytics and reports data
     */
    public function analytics(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user->hasRole('Rector')) {
            return response()->json([
                'type' => 'https://map-hms.dev/errors/unauthorized',
                'title' => 'Unauthorized',
                'status' => Response::HTTP_FORBIDDEN,
                'detail' => 'Only Rectors can access analytics.',
            ], Response::HTTP_FORBIDDEN);
        }

        $tenantId = $user->tenant_id;

        $analytics = [
            'approval_turnaround' => $this->getApprovalTurnaround($tenantId),
            'incident_categories' => $this->getIncidentCategories($tenantId),
            'occupancy_trend' => $this->getOccupancyTrend($tenantId),
        ];

        return response()->json(['data' => $analytics]);
    }

    // ============ Private Helper Methods ============

    private function calculateOccupancy(int $tenantId): array
    {
        $totalBeds = RoomBed::whereHas('room.hostel', function ($q) use ($tenantId) {
            $q->where('tenant_id', $tenantId);
        })->where('status', 'available')->count();

        $occupiedBeds = RoomAllocation::whereHas('bed.room.hostel', function ($q) use ($tenantId) {
            $q->where('tenant_id', $tenantId);
        })->whereNull('effective_to')->count();

        $available = $totalBeds - $occupiedBeds;
        $percent = $totalBeds > 0 ? round(($occupiedBeds / $totalBeds) * 100, 1) : 0;

        return [
            'total_beds' => $totalBeds,
            'occupied' => $occupiedBeds,
            'available' => $available,
            'percent' => $percent,
        ];
    }

    private function getPendingApprovals(int $tenantId): array
    {
        $pending = OutPass::where('tenant_id', $tenantId)
            ->where('status', 'pending')
            ->get();

        $count = $pending->count();

        if ($count === 0) {
            return [
                'count' => 0,
                'median_age_hours' => 0,
            ];
        }

        $ages = $pending->map(fn($op) => now()->diffInHours($op->requested_at))->sort()->values();
        $medianAge = $ages[$ages->count() / 2] ?? 0;

        return [
            'count' => $count,
            'median_age_hours' => round($medianAge, 1),
        ];
    }

    private function getIncidentsToday(int $tenantId): array
    {
        $incidents = Incident::where('tenant_id', $tenantId)
            ->whereDate('opened_at', today())
            ->get();

        $byType = $incidents->groupBy('type')->map->count()->toArray();

        return [
            'count' => $incidents->count(),
            'by_type' => $byType,
        ];
    }

    private function getLateReturnsToday(int $tenantId): int
    {
        return Incident::where('tenant_id', $tenantId)
            ->where('type', 'LateReturn')
            ->whereDate('opened_at', today())
            ->count();
    }

    private function getLateReturns7d(int $tenantId): int
    {
        return Incident::where('tenant_id', $tenantId)
            ->where('type', 'LateReturn')
            ->where('opened_at', '>=', now()->subDays(7))
            ->count();
    }

    private function getAutoExpired24h(int $tenantId): int
    {
        return OutPass::where('tenant_id', $tenantId)
            ->where('status', 'expired')
            ->where('decided_at', '>=', now()->subHours(24))
            ->count();
    }

    private function getHostelsSummary(int $tenantId): array
    {
        $hostels = Hostel::where('tenant_id', $tenantId)->get();

        return $hostels->map(function ($hostel) {
            $totalBeds = RoomBed::whereHas('room', function ($q) use ($hostel) {
                $q->where('hostel_id', $hostel->id);
            })->where('status', 'available')->count();

            $occupiedBeds = RoomAllocation::whereHas('bed.room', function ($q) use ($hostel) {
                $q->where('hostel_id', $hostel->id);
            })->whereNull('effective_to')->count();

            $occupancyPercent = $totalBeds > 0 ? round(($occupiedBeds / $totalBeds) * 100, 1) : 0;

            $pendingApprovals = OutPass::where('hostel_id', $hostel->id)
                ->where('status', 'pending')
                ->count();

            $openIncidents = Incident::where('hostel_id', $hostel->id)
                ->where('status', 'open')
                ->count();

            return [
                'id' => $hostel->id,
                'name' => $hostel->name,
                'gender' => $hostel->gender_mode->value,
                'occupancy_percent' => $occupancyPercent,
                'pending_approvals' => $pendingApprovals,
                'open_incidents' => $openIncidents,
            ];
        })->toArray();
    }

    private function getApprovalTurnaround(int $tenantId): array
    {
        $approved = OutPass::where('tenant_id', $tenantId)
            ->whereIn('status', ['approved', 'declined'])
            ->whereNotNull('decided_at')
            ->where('decided_at', '>=', now()->subDays(7))
            ->get();

        if ($approved->isEmpty()) {
            return [
                'avg_hours' => 0,
                'median_hours' => 0,
                'total_decisions' => 0,
            ];
        }

        $turnarounds = $approved->map(function ($op) {
            return $op->decided_at->diffInHours($op->requested_at);
        })->sort()->values();

        $avgHours = round($turnarounds->avg(), 1);
        $medianHours = round($turnarounds[$turnarounds->count() / 2] ?? 0, 1);

        return [
            'avg_hours' => $avgHours,
            'median_hours' => $medianHours,
            'total_decisions' => $approved->count(),
        ];
    }

    private function getIncidentCategories(int $tenantId): array
    {
        return Incident::where('tenant_id', $tenantId)
            ->where('opened_at', '>=', now()->subDays(30))
            ->selectRaw('type, COUNT(*) as count')
            ->groupBy('type')
            ->pluck('count', 'type')
            ->toArray();
    }

    private function getOccupancyTrend(int $tenantId): array
    {
        // Simplified: current occupancy
        // TODO: Implement time-series trend when historical data exists
        return [
            'current' => $this->calculateOccupancy($tenantId)['percent'],
            'previous_month' => null,
        ];
    }
}

