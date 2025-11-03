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
        // NOTE: tenant_id removed - we're in tenant context, no tenant_id column in tenant DB
        
        $totalFacilities = SportsFacility::where('is_active', true)->count();
        $activeBookings = FacilityBooking::where('status', 'active')->count();

        // Real checklist backlog query
        $pendingChecklists = 0;
        if (class_exists(\App\Domain\Checklists\Models\ChecklistInstance::class)) {
            $pendingChecklists = \App\Domain\Checklists\Models\ChecklistInstance::where('status', 'pending')->count();
        }

        $metrics = [
            'total_facilities' => $totalFacilities,
            'active_bookings' => $activeBookings,
            'available_facilities' => max(0, $totalFacilities - $activeBookings),
            'pending_checklists' => $pendingChecklists,
            'updated_at' => now()->toIso8601String(),
        ];

        return response()->json(['data' => $metrics]);
    }

    private function getCampusManagerDashboard($user): JsonResponse
    {
        // NOTE: tenant_id removed - we're in tenant context, no tenant_id column in tenant DB
        
        // Real queries instead of mocked data
        $totalStudents = \App\Models\Student::count();
        
        // Present today - actual query
        $presentToday = \App\Models\AttendanceLog::whereDate('attendance_date', today())
            ->where('status', 'present')
            ->distinct('student_id')
            ->count('student_id');
        
        // Absent today - real calculation
        $absentToday = $totalStudents - $presentToday;
        
        // Active gate passes - real query
        $activeGatePasses = OutPass::where('status', \App\Enums\OutPassStatus::APPROVED)
            ->where('valid_until', '>', now())
            ->count();
        
        // Pending complaints/tickets - real query
        $pendingComplaints = Ticket::whereIn('status', ['open', 'in_progress'])->count();
        
        // Pending approvals - real query
        $pendingApprovals = OutPass::where('status', \App\Enums\OutPassStatus::PENDING)->count();

        $metrics = [
            'total_students' => $totalStudents,
            'present_today' => $presentToday,
            'absent_today' => $absentToday,
            'active_gate_passes' => $activeGatePasses,
            'pending_complaints' => $pendingComplaints,
            'pending_approvals' => $pendingApprovals,
            'updated_at' => now()->toIso8601String(),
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
        // NOTE: tenant_id removed - we're in tenant context, no tenant_id column in tenant DB
        
        // Real queries
        $totalStudents = \App\Models\Student::count();
        $activeGatePasses = OutPass::where('status', \App\Enums\OutPassStatus::APPROVED)
            ->where('valid_until', '>', now())
            ->count();
        
        $presentToday = \App\Models\AttendanceLog::whereDate('attendance_date', today())
            ->where('status', 'present')
            ->distinct('student_id')
            ->count('student_id');
        
        $absentToday = max(0, $totalStudents - $presentToday);
        
        $pendingComplaints = Ticket::whereIn('status', ['open', 'in_progress'])->count();
        $pendingApprovals = OutPass::where('status', \App\Enums\OutPassStatus::PENDING)->count();
        
        // Checklist backlog (if applicable)
        $checklistBacklog = 0;
        if (class_exists(\App\Domain\Checklists\Models\ChecklistInstance::class)) {
            $checklistBacklog = \App\Domain\Checklists\Models\ChecklistInstance::where('status', 'pending')->count();
        }
        
        return response()->json([
            'data' => [
                'total_students' => $totalStudents,
                'present_today' => $presentToday,
                'absent_today' => $absentToday,
                'active_gate_passes' => $activeGatePasses,
                'pending_complaints' => $pendingComplaints,
                'pending_approvals' => $pendingApprovals,
                'checklist_backlog' => $checklistBacklog,
                'updated_at' => now()->toIso8601String(),
            ],
        ]);
    }
}
