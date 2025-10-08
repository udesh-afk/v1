<?php

/**
 * GateController
 * 
 * Module: Gate
 * Purpose: Handle gate operations including student entry/exit, device management, and visitor control
 * Key routes: POST /gate/out, POST /gate/in, GET /gate/outpasses/today, GET /gate/visitors/today
 * Policies: GatePolicy@out, GatePolicy@in, GatePolicy@listOutPasses, GatePolicy@visitorsList
 * @tenant-scope: All operations scoped to user's tenant_id
 * Feature flags: None (core functionality)
 * Side effects: Audit logging, metrics collection, notifications
 * Owner: MAP Co-Pilot
 */

namespace App\Http\Controllers;

use App\Domain\Gate\Models\GateDevice;
use App\Domain\Gate\Models\GateEntry;
use App\Domain\Visitors\Models\GuestVisit;
use App\Models\Domain\OutPass\OutPass;
use App\Models\GateDutyHandover;
use App\Models\Hostel;
use App\Models\Student;
use App\Services\AuditLogger;
use App\Services\Gate\DeviceGuard;
use App\Services\Gate\OtpVerifier;
use App\Services\Gate\VisitingHoursService;
use App\Services\Metrics\Metrics;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class GateController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
        private readonly OtpVerifier $otpVerifier,
        private readonly DeviceGuard $deviceGuard,
        private readonly VisitingHoursService $visitingHoursService
    ) {}

    /**
     * Get today's approved outpasses for the caller's hostel(s)
     * 
     * @param Request $request HTTP request with user authentication
     * @return JsonResponse List of approved outpasses for today
     * @tenant-scope: Automatically filtered by user's tenant_id
     * @policy: GatePolicy@listOutPasses
     */
    public function listOutPasses(Request $request): JsonResponse
    {
        $this->authorize('listOutPasses', GateEntry::class);

        $user = $request->user();
        $tenantId = $user->tenant_id;

        // Get hostels the user can access
        $hostelIds = $this->getAccessibleHostelIds($user);

        $outpasses = OutPass::query()
            ->where('tenant_id', $tenantId)
            ->whereIn('hostel_id', $hostelIds)
            ->where('status', 'approved')
            ->whereDate('requested_at', today())
            ->select(['id', 'student_id', 'requested_at as start_at', 'valid_until as return_by', 'status'])
            ->get();

        return response()->json($outpasses);
    }

    /**
     * Process student going OUT through the gate
     * 
     * @param Request $request HTTP request with student identification and method
     * @return JsonResponse Gate entry record with verification status
     * @tenant-scope: Student must belong to user's tenant
     * @policy: GatePolicy@out
     * @audit: gate.out event logged with student and method details
     * @metrics: GateOut counter incremented with method and verification status
     */
    public function out(Request $request): JsonResponse
    {
        $this->authorize('out', GateEntry::class);

        $validated = $request->validate([
            'student_uid' => ['nullable', 'string'],
            'student_id' => ['nullable', 'integer', 'exists:users,id'],
            'method' => ['required', 'in:qr,otp,manual'],
            'otp_code' => ['nullable', 'string'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $user = $request->user();
        $tenantId = $user->tenant_id;

        // Resolve student
        $student = $this->resolveStudent($validated, $tenantId);
        if (!$student) {
            throw ValidationException::withMessages([
                'student' => ['Student not found'],
            ]);
        }

        // @feature-flag: Device guard check for enhanced security
        $this->deviceGuard->assert($request, $user, $student->hostel_id);

        // Check for approved outpass within time window
        $outpass = $this->findApprovedOutpass($student, $tenantId);
        $method = $validated['method'];

        if (!$outpass && $method !== 'manual') {
            throw ValidationException::withMessages([
                'outpass' => ['E_OUTPASS_REQUIRED'],
            ]);
        }

        // Verify OTP if method is OTP
        $verified = true;
        if ($method === 'otp') {
            $verified = $this->otpVerifier->check($student, $validated['otp_code'] ?? '');
        } elseif ($method === 'manual') {
            $verified = false;
        }

        // Create gate entry
        $gateEntry = GateEntry::create([
            'tenant_id' => $tenantId,
            'hostel_id' => $student->hostel_id,
            'student_id' => $student->id,
            'outpass_id' => $outpass?->id,
            'event' => 'student_exit',
            'occurred_at' => now(),
            'source' => 'web',
            'direction' => GateEntry::DIRECTION_OUT,
            'method' => $method,
            'verified' => $verified,
            'verified_at' => $verified ? now() : null,
            'guard_user_id' => $user->id,
            'guard_id' => $user->id,
            'note' => $validated['note'] ?? null,
        ]);

        // Audit log
        $this->auditLogger->log('gate.out', $gateEntry, [
            'student_id' => $student->id,
            'outpass_id' => $outpass?->id,
            'method' => $method,
            'verified' => $verified,
        ]);

        // Send metrics
        Metrics::count('GateOut', 1, [
            'tenant_id' => $tenantId,
            'hostel_id' => $student->hostel_id,
            'method' => $method,
            'verified' => $verified ? 'true' : 'false',
            'late' => '0', // Out is never late
        ]);

        return response()->json([
            'id' => $gateEntry->id,
            'verified' => $verified,
            'outpass_id' => $outpass?->id,
        ], 201);
    }

    /**
     * Process student coming IN through the gate
     * 
     * @param Request $request HTTP request with student identification and method
     * @return JsonResponse Gate entry record with late minutes calculation
     * @tenant-scope: Student must belong to user's tenant
     * @policy: GatePolicy@in
     * @audit: gate.in and gate.late_return events logged
     * @metrics: GateIn counter incremented with method and late status
     */
    public function in(Request $request): JsonResponse
    {
        $this->authorize('in', GateEntry::class);

        $validated = $request->validate([
            'student_uid' => ['nullable', 'string'],
            'student_id' => ['nullable', 'integer', 'exists:users,id'],
            'method' => ['required', 'in:qr,otp,manual'],
            'otp_code' => ['nullable', 'string'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $user = $request->user();
        $tenantId = $user->tenant_id;

        // Resolve student
        $student = $this->resolveStudent($validated, $tenantId);
        if (!$student) {
            throw ValidationException::withMessages([
                'student' => ['Student not found'],
            ]);
        }

        // Device guard check (feature-flagged)
        $this->deviceGuard->assert($request, $user, $student->hostel_id);

        // Find latest open approved outpass for today or last out gate entry
        $outpass = $this->findLatestOpenOutpass($student, $tenantId);
        $outGateEntry = $this->findLatestOutEntry($student, $tenantId);

        // Use outpass from out gate entry if no direct outpass found
        if (!$outpass && $outGateEntry?->outpass_id) {
            $outpass = OutPass::find($outGateEntry->outpass_id);
        }

        // Calculate late minutes
        $lateMinutes = 0;
        if ($outpass && $outpass->valid_until) {
            $now = Carbon::now('Asia/Kolkata');
            $returnBy = Carbon::parse($outpass->valid_until)->setTimezone('Asia/Kolkata');
            // If now > returnBy, student is late
            if ($now->greaterThan($returnBy)) {
                $lateMinutes = (int) $now->diffInMinutes($returnBy, false);
                // Ensure positive value for API response
                if ($lateMinutes < 0) {
                    $lateMinutes = abs($lateMinutes);
                }
            }
        }

        // Verify OTP if method is OTP
        $method = $validated['method'];
        $verified = true;
        if ($method === 'otp') {
            $verified = $this->otpVerifier->check($student, $validated['otp_code'] ?? '');
        } elseif ($method === 'manual') {
            $verified = false;
        }

        // Create gate entry
        $gateEntry = GateEntry::create([
            'tenant_id' => $tenantId,
            'hostel_id' => $student->hostel_id,
            'student_id' => $student->id,
            'outpass_id' => $outpass?->id,
            'event' => 'student_entry',
            'occurred_at' => now(),
            'source' => 'web',
            'direction' => GateEntry::DIRECTION_IN,
            'method' => $method,
            'verified' => $verified,
            'verified_at' => $verified ? now() : null,
            'guard_user_id' => $user->id,
            'guard_id' => $user->id,
            'note' => $validated['note'] ?? null,
            'late_minutes' => $lateMinutes,
        ]);

        // Audit logs
        if ($lateMinutes > 0) {
            $this->auditLogger->log('gate.late_return', $gateEntry, [
                'student_id' => $student->id,
                'late_minutes' => $lateMinutes,
                'outpass_id' => $outpass?->id,
            ]);
        }

        $this->auditLogger->log('gate.in', $gateEntry, [
            'student_id' => $student->id,
            'method' => $method,
            'verified' => $verified,
        ]);

        // Send metrics
        Metrics::count('GateIn', 1, [
            'tenant_id' => $tenantId,
            'hostel_id' => $student->hostel_id,
            'method' => $method,
            'verified' => $verified ? 'true' : 'false',
            'late' => $lateMinutes > 0 ? '1' : '0',
        ]);

        return response()->json([
            'id' => $gateEntry->id,
            'late_minutes' => $lateMinutes,
        ], 201);
    }

    private function getAccessibleHostelIds($user): array
    {
        return \App\Support\HostelScope::idsFor($user);
    }

    private function resolveStudent(array $validated, int $tenantId): ?Student
    {
        if (isset($validated['student_id'])) {
            return Student::where('tenant_id', $tenantId)
                ->where('user_id', $validated['student_id'])
                ->first();
        }

        if (isset($validated['student_uid'])) {
            return Student::where('tenant_id', $tenantId)
                ->where('student_uid', $validated['student_uid'])
                ->first();
        }

        return null;
    }

    private function findApprovedOutpass(Student $student, int $tenantId): ?OutPass
    {
        $now = Carbon::now();
        $windowStart = $now->copy()->subMinutes(60); // 60 minutes before now

        return OutPass::query()
            ->where('tenant_id', $tenantId)
            ->where('student_id', $student->id)
            ->where('status', 'approved')
            ->where('requested_at', '<=', $now)
            ->where('requested_at', '>=', $windowStart)
            ->first();
    }

    private function findLatestOpenOutpass(Student $student, int $tenantId): ?OutPass
    {
        return OutPass::query()
            ->where('tenant_id', $tenantId)
            ->where('student_id', $student->id)
            ->where('status', 'approved')
            ->whereDate('requested_at', today())
            ->orderBy('requested_at', 'desc')
            ->first();
    }

    private function findLatestOutEntry(Student $student, int $tenantId): ?GateEntry
    {
        return GateEntry::query()
            ->where('tenant_id', $tenantId)
            ->where('student_id', $student->id)
            ->where('direction', GateEntry::DIRECTION_OUT)
            ->whereDate('created_at', today())
            ->orderBy('created_at', 'desc')
            ->first();
    }

    /**
     * Register a gate device
     */
    public function registerDevice(Request $request): JsonResponse
    {
        $this->authorize('devicesRegister', GateEntry::class);

        $validated = $request->validate([
            'hostel_id' => ['required', 'integer', 'exists:hostels,id'],
            'device_uuid' => ['required', 'string', 'max:255'],
            'name' => ['required', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $tenantId = $user->tenant_id;

        $device = GateDevice::query()->updateOrCreate(
            [
                'tenant_id' => $tenantId,
                'hostel_id' => $validated['hostel_id'],
                'device_uuid' => $validated['device_uuid'],
            ],
            [
                'name' => $validated['name'],
                'is_active' => true,
                'enrolled_by_user_id' => $user->id,
                'enrolled_at' => now(),
            ]
        );

        return response()->json([
            'id' => $device->id,
            'hostel_id' => $device->hostel_id,
            'device_uuid' => $device->device_uuid,
            'is_active' => $device->is_active,
        ], 201);
    }

    /**
     * Heartbeat from a gate device
     */
    public function heartbeat(Request $request): JsonResponse
    {
        $this->authorize('devicesHeartbeat', GateEntry::class);

        $validated = $request->validate([
            'device_uuid' => ['required', 'string'],
            'hostel_id' => ['required', 'integer', 'exists:hostels,id'],
        ]);

        $user = $request->user();
        $device = GateDevice::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('hostel_id', $validated['hostel_id'])
            ->where('device_uuid', $validated['device_uuid'])
            ->where('is_active', true)
            ->firstOrFail();

        $device->update(['last_seen_at' => now()]);

        return response()->json([
            'ok' => true,
            'last_seen_at' => $device->last_seen_at,
            'hostel_id' => $device->hostel_id,
        ]);
    }

    /**
     * List today's visitors for a hostel
     */
    public function listVisitors(Request $request): JsonResponse
    {
        $this->authorize('visitorsList', GateEntry::class);

        $validated = $request->validate([
            'hostel_id' => ['required', 'integer', 'exists:hostels,id'],
        ]);

        $user = $request->user();
        $hostelId = $validated['hostel_id'];

        // Device guard check
        $this->deviceGuard->assert($request, $user, $hostelId);

        $hostel = Hostel::findOrFail($hostelId);
        $window = $this->visitingHoursService->getWindowForToday($hostel);

        $now = Carbon::now('Asia/Kolkata');
        $withinWindow = $now->between($window['start'], $window['end']);

        // Query guest_visits for today
        $guestVisits = GuestVisit::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('hostel_id', $hostelId)
            ->whereDate('visit_date', today())
            ->whereIn('status', [GuestVisit::STATUS_PRE_REGISTERED, GuestVisit::STATUS_ALLOWED])
            ->get();

        $visitors = $guestVisits->map(function ($visit) use ($withinWindow) {
            return [
                'id' => $visit->id,
                'student_id' => $visit->student_id,
                'name' => $visit->name,
                'phone' => $visit->phone,
                'whom_to_meet' => $visit->whom_to_meet,
                'within_window' => $withinWindow,
            ];
        })->values()->toArray();

        return response()->json([
            'visitors' => $visitors,
            'window' => [
                'start' => $window['start']->toISOString(),
                'end' => $window['end']->toISOString(),
                'within_window' => $withinWindow,
            ],
        ]);
    }

    /**
     * Allow a visitor
     */
    public function allowVisitor(Request $request, int $id): JsonResponse
    {
        $this->authorize('visitorsAllow', GateEntry::class);

        $validated = $request->validate([
            'hostel_id' => ['required', 'integer', 'exists:hostels,id'],
            'method' => ['required', 'in:qr,otp,manual'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $user = $request->user();
        $hostelId = $validated['hostel_id'];

        // Device guard check
        $this->deviceGuard->assert($request, $user, $hostelId);

        $hostel = Hostel::findOrFail($hostelId);
        $window = $this->visitingHoursService->getWindowForToday($hostel);

        $now = Carbon::now('Asia/Kolkata');

        // Enforce visiting hours
        if ($now->lessThan($window['start']) || $now->greaterThan($window['end'])) {
            throw ValidationException::withMessages([
                'window' => ['E_VISIT_WINDOW: Outside visiting hours'],
            ]);
        }

        // Find and update guest visit
        $guestVisit = GuestVisit::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('id', $id)
            ->firstOrFail();

        $guestVisit->update([
            'status' => GuestVisit::STATUS_ALLOWED,
            'allowed_by_user_id' => $user->id,
            'allowed_at' => now(),
        ]);

        $this->auditLogger->log('gate.visitor_allowed', $hostel, [
            'visitor_id' => $id,
            'method' => $validated['method'],
        ]);

        return response()->json(['ok' => true]);
    }

    /**
     * Deny a visitor
     */
    public function denyVisitor(Request $request, int $id): JsonResponse
    {
        $this->authorize('visitorsDeny', GateEntry::class);

        $validated = $request->validate([
            'hostel_id' => ['required', 'integer', 'exists:hostels,id'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $user = $request->user();
        $hostelId = $validated['hostel_id'];

        // Device guard check
        $this->deviceGuard->assert($request, $user, $hostelId);

        $hostel = Hostel::findOrFail($hostelId);

        // Find and update guest visit
        $guestVisit = GuestVisit::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('id', $id)
            ->firstOrFail();

        $guestVisit->update([
            'status' => GuestVisit::STATUS_DENIED,
            'denied_by_user_id' => $user->id,
            'denied_at' => now(),
        ]);

        $this->auditLogger->log('gate.visitor_denied', $hostel, [
            'visitor_id' => $id,
        ]);

        return response()->json(['ok' => true]);
    }

    /**
     * Get today's duty handovers for the caller's hostel(s)
     *
     * @param Request $request HTTP request with user authentication
     * @return JsonResponse List of duty handovers for today
     */
    public function listDutyHandovers(Request $request): JsonResponse
    {
        $this->authorize('listDutyHandovers', GateDutyHandover::class);

        $handovers = GateDutyHandover::query()
            ->where('tenant_id', auth()->user()->tenant_id)
            ->whereHas('hostel', function ($query) {
                $query->whereIn('id', auth()->user()->getAccessibleHostelIds());
            })
            ->where(function ($query) {
                $query->whereDate('shift_start', today())
                    ->orWhereDate('shift_end', today());
            })
            ->with(['guardUser', 'hostel'])
            ->orderBy('shift_start')
            ->get();

        return response()->json([
            'data' => $handovers->map(function (GateDutyHandover $handover) {
                return [
                    'id' => $handover->id,
                    'guard' => [
                        'id' => $handover->guardUser->id,
                        'name' => $handover->guardUser->name,
                    ],
                    'hostel' => [
                        'id' => $handover->hostel->id,
                        'name' => $handover->hostel->name,
                    ],
                    'shift_start' => $handover->shift_start->toISOString(),
                    'shift_end' => $handover->shift_end->toISOString(),
                    'status' => $handover->status,
                    'incidents_count' => $handover->incidents_count,
                    'entries_processed' => $handover->entries_processed,
                    'issues_reported' => $handover->issues_reported,
                    'is_active' => $handover->isActive(),
                    'is_today' => $handover->isToday(),
                    'shift_duration_hours' => $handover->getShiftDuration(),
                ];
            }),
        ]);
    }

    /**
     * Create a duty handover record
     *
     * @param Request $request HTTP request with handover details
     * @return JsonResponse Created handover record
     */
    public function createDutyHandover(Request $request): JsonResponse
    {
        $this->authorize('createDutyHandover', GateDutyHandover::class);

        $validated = $request->validate([
            'hostel_id' => 'required|exists:hostels,id',
            'shift_start' => 'required|date|after:now',
            'shift_end' => 'required|date|after:shift_start',
            'notes' => 'nullable|string|max:1000',
        ]);

        // Ensure user has access to the specified hostel
        $hostel = Hostel::where('id', $validated['hostel_id'])
            ->where('tenant_id', auth()->user()->tenant_id)
            ->firstOrFail();

        $handover = GateDutyHandover::create([
            'tenant_id' => auth()->user()->tenant_id,
            'hostel_id' => $validated['hostel_id'],
            'guard_id' => auth()->id(),
            'shift_start' => $validated['shift_start'],
            'shift_end' => $validated['shift_end'],
            'notes' => $validated['notes'],
            'status' => 'active',
        ]);

        $this->auditLogger->log('gate.duty_handover.created', [
            'handover_id' => $handover->id,
            'hostel_id' => $handover->hostel_id,
            'shift_start' => $handover->shift_start,
            'shift_end' => $handover->shift_end,
        ]);

        return response()->json([
            'message' => 'Duty handover created successfully',
            'handover' => $handover->load(['guardUser', 'hostel']),
        ], 201);
    }

    /**
     * Complete a duty handover
     *
     * @param GateDutyHandover $handover The handover to complete
     * @param Request $request HTTP request with completion details
     * @return JsonResponse Updated handover record
     */
    public function completeDutyHandover(Request $request, GateDutyHandover $handover): JsonResponse
    {
        $this->authorize('completeDutyHandover', $handover);

        $validated = $request->validate([
            'incidents_count' => 'required|integer|min:0',
            'entries_processed' => 'required|integer|min:0',
            'issues_reported' => 'nullable|string|max:2000',
            'completion_notes' => 'nullable|string|max:1000',
        ]);

        $handover->update([
            'incidents_count' => $validated['incidents_count'],
            'entries_processed' => $validated['entries_processed'],
            'issues_reported' => $validated['issues_reported'],
        ]);

        $handover->markCompleted($validated['completion_notes']);

        $this->auditLogger->log('gate.duty_handover.completed', [
            'handover_id' => $handover->id,
            'incidents_count' => $handover->incidents_count,
            'entries_processed' => $handover->entries_processed,
        ]);

        return response()->json([
            'message' => 'Duty handover completed successfully',
            'handover' => $handover->load(['guardUser', 'hostel']),
        ]);
    }

    /**
     * Process QR scan for gate entry
     *
     * @param Request $request HTTP request with QR data
     * @return JsonResponse Scan result with student info
     */
    public function scanQR(Request $request): JsonResponse
    {
        $this->authorize('scanQR', GateEntry::class);

        $validated = $request->validate([
            'qr_data' => 'required|string',
            'action' => 'required|in:out,in',
        ]);

        $qrData = json_decode($validated['qr_data'], true);

        if (!$qrData || !isset($qrData['student_uid'])) {
            return response()->json([
                'error' => 'Invalid QR code format',
            ], 422);
        }

        // Find student by UID
        $student = Student::where('student_uid', $qrData['student_uid'])
            ->whereHas('user', function ($query) {
                $query->where('tenant_id', auth()->user()->tenant_id);
            })
            ->first();

        if (!$student) {
            return response()->json([
                'error' => 'Student not found',
            ], 404);
        }

        // Check if there's an approved outpass for this student
        $outpass = OutPass::where('student_id', $student->id)
            ->where('status', 'approved')
            ->where('tenant_id', auth()->user()->tenant_id)
            ->where(function ($query) {
                $query->whereNull('return_by')
                    ->orWhere('return_by', '>', now());
            })
            ->first();

        return response()->json([
            'student' => [
                'id' => $student->id,
                'student_uid' => $student->student_uid,
                'name' => $student->user->name,
                'hostel' => $student->hostel->name,
            ],
            'outpass' => $outpass ? [
                'id' => $outpass->id,
                'valid_until' => $outpass->return_by,
                'is_valid' => $outpass->isValidForExit(),
            ] : null,
            'action' => $validated['action'],
            'timestamp' => now()->toISOString(),
        ]);
    }
}

