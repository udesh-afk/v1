<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\FacilityBooking;
use App\Models\SportsFacility;
use App\Models\Domain\OutPass\OutPass;
use App\Domain\Tickets\Models\Ticket;
use App\Support\Roles;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = Auth::user();

        // Return role-specific dashboard data
        switch ($user->roles->first()?->name) {
            case Roles::SPORTS_MANAGER:
                return $this->getSportsManagerDashboard($user);
            case Roles::CAMPUS_MANAGER:
                return $this->getCampusManagerDashboard($user);
            case Roles::STUDENT:
                return $this->getStudentDashboard($user);
            default:
                return $this->getGeneralDashboard($user);
        }
    }

    private function getSportsManagerDashboard($user): JsonResponse
    {
        $tenantId = $user->tenant_id;

        $totalFacilities = SportsFacility::where('is_active', true)->count();
        $activeBookings = FacilityBooking::where('status', 'active')->count();

        $metrics = [
            'total_facilities' => $totalFacilities,
            'active_bookings' => $activeBookings,
            'available_facilities' => max(0, $totalFacilities - $activeBookings),
            'pending_checklists' => 1, // This would need to be implemented based on checklist system
        ];

        return response()->json(['data' => $metrics]);
    }

    private function getCampusManagerDashboard($user): JsonResponse
    {
        $tenantId = $user->tenant_id;

        $metrics = [
            'total_students' => \App\Models\Student::count(),
            'present_today' => \App\Models\AttendanceLog::whereDate('created_at', now()->toDateString())
                ->where('status', 'present')
                ->distinct('student_id')
                ->count(),
            'absent_today' => \App\Models\Student::count() - $this->getPresentTodayCount($tenantId),
            'active_gate_passes' => OutPass::where('status', 'approved')
                ->where('valid_until', '>', now())
                ->count(),
            'pending_complaints' => Ticket::where('status', 'open')->count(),
        ];

        return response()->json(['data' => $metrics]);
    }

    private function getStudentDashboard($user): JsonResponse
    {
        $student = $user->student;
        if (!$student) {
            return response()->json(['data' => []]);
        }

        $metrics = [
            'active_bookings' => FacilityBooking::where('student_id', $student->id)
                ->where('status', 'active')
                ->count(),
            'upcoming_bookings' => FacilityBooking::where('student_id', $student->id)
                ->where('status', 'active')
                ->where('start_at', '>', now())
                ->count(),
            'pending_requests' => Ticket::where('reporter_student_id', $student->id)
                ->where('status', 'open')
                ->count(),
        ];

        return response()->json(['data' => $metrics]);
    }

    private function getGeneralDashboard($user): JsonResponse
    {
        return response()->json(['data' => [
            'total_students' => \App\Models\Student::count(),
            'active_gate_passes' => OutPass::where('status', 'approved')
                ->where('valid_until', '>', now())
                ->count(),
        ]]);
    }

    private function getPresentTodayCount($tenantId): int
    {
        // This would need to be implemented based on actual attendance system
        return \App\Models\Student::count() * 0.85; // Mock 85% attendance
    }
}
