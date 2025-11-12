<?php

namespace App\Filament\Rector\Pages;

use App\Enums\OutPassStatus;
use App\Enums\OutPassType;
use App\Models\AuditLog;
use App\Models\Domain\OutPass\OutPass;
use App\Models\PiiRevealLog;
use App\Models\Student;
use App\Services\StepUpOtpService;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

class Insights extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-chart-bar';

    protected static ?string $navigationLabel = 'Insights';

    protected static ?string $navigationGroup = 'Analytics';

    protected static ?int $navigationSort = 20;

    protected static ?string $slug = 'insights';

    protected static string $view = 'filament.rector.pages.insights';

    protected $listeners = [
        'rector-insights:screenshot-attempt' => 'registerScreenshotAttempt',
    ];

    public array $stats = [];

    public array $criticalOutPasses = [];

    public array $recentPiiLogs = [];

    public array $piiRevealState = [];

    public ?string $sensitiveOtpCode = null;

    public bool $otpVerified = false;

    public ?string $sensitiveStepUpToken = null;

    public ?string $pendingSensitiveSessionId = null;

    public function mount(StepUpOtpService $stepUpOtpService): void
    {
        abort_unless(Auth::user()?->hasRole('Rector'), 403);

        $this->refreshStats();
        $this->refreshCriticalOutPasses();
        $this->refreshRecentPiiLogs();

        $this->sensitiveStepUpToken = $stepUpOtpService->getStepUpToken(
            Auth::user(),
            StepUpOtpService::PURPOSE_SENSITIVE_ACTION
        );
        $this->otpVerified = $this->sensitiveStepUpToken !== null;
    }

    public function refreshStats(): void
    {
        $tenantId = Auth::user()?->tenant_id;
        if (!$tenantId) {
            $this->stats = [];
            return;
        }

        $base = OutPass::query()->where('tenant_id', $tenantId);
        $now = now();

        $this->stats = [
            'pending_total' => (clone $base)->where('status', OutPassStatus::PENDING)->count(),
            'pending_overnight' => (clone $base)->where('status', OutPassStatus::PENDING)->where('overnight', true)->count(),
            'emergency_pending' => (clone $base)->where('status', OutPassStatus::PENDING)->where('reason', OutPassType::EMERGENCY_EXIT)->count(),
            'auto_expired_last_24h' => (clone $base)->where('status', OutPassStatus::EXPIRED)->where('decided_at', '>=', $now->copy()->subHours(24))->count(),
            'approved_last_7d' => (clone $base)->where('status', OutPassStatus::APPROVED)->where('decided_at', '>=', $now->copy()->subDays(7))->count(),
            'median_approval_hours' => $this->calculateMedianApprovalHours($tenantId),
            'pii_reveals_last_7d' => PiiRevealLog::query()->where('revealed_at', '>=', $now->copy()->subDays(7))->count(),
        ];
    }

    protected function calculateMedianApprovalHours(string $tenantId): float
    {
        $records = OutPass::query()
            ->where('tenant_id', $tenantId)
            ->where('status', OutPassStatus::APPROVED)
            ->whereNotNull('decided_at')
            ->selectRaw('EXTRACT(EPOCH FROM (decided_at - requested_at)) as approval_seconds')
            ->orderByDesc('decided_at')
            ->limit(200)
            ->pluck('approval_seconds')
            ->filter(fn ($seconds) => $seconds !== null);

        if ($records->isEmpty()) {
            return 0.0;
        }

        $sorted = $records->sort()->values();
        $median = $sorted->median();

        return round(($median ?: 0) / 3600, 1);
    }

    public function refreshCriticalOutPasses(): void
    {
        $tenantId = Auth::user()?->tenant_id;

        if (!$tenantId) {
            $this->criticalOutPasses = [];
            return;
        }

        $critical = OutPass::query()
            ->with(['student.user', 'hostel'])
            ->where('tenant_id', $tenantId)
            ->where(function (Builder $query): void {
                $query->where('status', OutPassStatus::PENDING)
                    ->orWhere(function (Builder $overdue): void {
                        $overdue->where('status', OutPassStatus::APPROVED)
                            ->where('expected_in_date', '<', now())
                            ->whereNull('actual_in_date');
                    });
            })
            ->orderByRaw("CASE WHEN reason = ? THEN 0 ELSE 1 END", [OutPassType::EMERGENCY_EXIT->value])
            ->orderBy('requested_at')
            ->limit(6)
            ->get();

        $this->criticalOutPasses = $critical->map(function (OutPass $outPass) {
            $student = $outPass->student;
            $user = $student?->user;

            return [
                'outpass_id' => $outPass->id,
                'student_id' => $student?->id,
                'student_name' => $user?->name ?? 'Unknown',
                'student_phone_masked' => $user?->phone ? substr($user->phone, 0, -4) . '••••' : 'Hidden',
                'hostel' => $outPass->hostel?->name ?? 'N/A',
                'reason' => $outPass->reason instanceof OutPassType ? $outPass->reason->label() : ucfirst((string) $outPass->reason),
                'status' => $outPass->status->label(),
                'overnight' => $outPass->overnight,
                'requested_at' => optional($outPass->requested_at)?->toDayDateTimeString(),
                'elapsed_hours' => optional($outPass->requested_at)?->diffInHours(now()),
                'expected_in' => optional($outPass->expected_in_date)?->toFormattedDateString(),
            ];
        })->values()->toArray();
    }

    public function refreshRecentPiiLogs(): void
    {
        $this->recentPiiLogs = PiiRevealLog::query()
            ->with(['student:id,student_uid,user_id', 'user:id,name'])
            ->orderBy('revealed_at', 'desc')
            ->limit(8)
            ->get()
            ->map(function (PiiRevealLog $log) {
                return [
                    'id' => $log->id,
                    'student_uid' => $log->student?->student_uid ?? 'Unknown',
                    'pii_type' => ucfirst($log->pii_type),
                    'revealed_by' => $log->user?->name ?? 'Unknown',
                    'revealed_at' => $log->revealed_at?->toDayDateTimeString(),
                ];
            })
            ->toArray();
    }

    public function requestSensitiveStepUp(StepUpOtpService $stepUpOtpService): void
    {
        $user = Auth::user();

        try {
            $result = $stepUpOtpService->startOtp($user, StepUpOtpService::PURPOSE_SENSITIVE_ACTION, 'sms');

            $this->pendingSensitiveSessionId = $result['session_id'];

            Notification::make()
                ->success()
                ->title('OTP sent')
                ->body('We sent a step-up OTP to your registered phone. Enter it within 10 minutes to reveal PII.')
                ->send();

            $this->dispatch('rector-insights:otp-requested');
        } catch (\Throwable $e) {
            Notification::make()
                ->danger()
                ->title('Failed to send OTP')
                ->body($e->getMessage())
                ->send();
        }
    }

    public function verifySensitiveStepUp(StepUpOtpService $stepUpOtpService): void
    {
        $user = Auth::user();

        if (!$this->sensitiveOtpCode) {
            Notification::make()
                ->warning()
                ->title('OTP missing')
                ->body('Enter the six-digit OTP you received before verifying.')
                ->send();
            return;
        }

        try {
            $isValid = $stepUpOtpService->verifyOtp(
                $user,
                StepUpOtpService::PURPOSE_SENSITIVE_ACTION,
                $this->sensitiveOtpCode
            );

            if (!$isValid) {
                Notification::make()
                    ->danger()
                    ->title('Invalid OTP')
                    ->body('The OTP is incorrect or expired. Request a new one and try again.')
                    ->send();
                return;
            }

            $this->sensitiveStepUpToken = $this->pendingSensitiveSessionId
                ?? $stepUpOtpService->getStepUpToken($user, StepUpOtpService::PURPOSE_SENSITIVE_ACTION);
            $this->otpVerified = true;
            $this->sensitiveOtpCode = null;

            Notification::make()
                ->success()
                ->title('OTP verified')
                ->body('Sensitive data can be revealed for the next 10 minutes.')
                ->send();

            $this->dispatch('rector-insights:otp-verified');
        } catch (\Throwable $e) {
            Notification::make()
                ->danger()
                ->title('Verification failed')
                ->body($e->getMessage())
                ->send();
        }
    }

    public function revealPii(int $studentId, string $piiType, StepUpOtpService $stepUpOtpService): void
    {
        $user = Auth::user();

        if (!$stepUpOtpService->isRecentlyVerified($user, StepUpOtpService::PURPOSE_SENSITIVE_ACTION)) {
            Notification::make()
                ->danger()
                ->title('Step-up required')
                ->body('Verify the step-up OTP to reveal sensitive information.')
                ->send();

            $this->otpVerified = false;
            $this->sensitiveStepUpToken = null;
            return;
        }

        $student = Student::query()->with(['user'])->find($studentId);

        if (!$student) {
            Notification::make()
                ->danger()
                ->title('Student not found')
                ->body('The selected student record could not be located.')
                ->send();
            return;
        }

        $value = $this->resolvePiiValue($student, $piiType);

        if ($value === null) {
            Notification::make()
                ->warning()
                ->title('PII unavailable')
                ->body('No data is stored for this category.')
                ->send();
            return;
        }

        $formatted = $this->formatPiiValue($value);

        $auditAction = match ($piiType) {
            'medical' => AuditLog::ACTION_PII_REVEAL_MEDICAL,
            'guardian' => AuditLog::ACTION_PII_REVEAL_GUARDIAN,
            default => AuditLog::ACTION_PII_REVEAL_CONTACT,
        };

        AuditLog::create([
            'user_id' => $user->id,
            'action' => $auditAction,
            'auditable_type' => Student::class,
            'auditable_id' => $student->id,
            'meta' => [
                'source' => 'rector_insights',
                'pii_type' => $piiType,
                'step_up_token' => $stepUpOtpService->getStepUpToken($user, StepUpOtpService::PURPOSE_SENSITIVE_ACTION),
            ],
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);

        PiiRevealLog::create([
            'user_id' => $user->id,
            'student_id' => $student->id,
            'pii_type' => $piiType,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'revealed_at' => now(),
            'metadata' => [
                'source' => 'rector_insights',
            ],
        ]);

        data_set($this->piiRevealState, "{$studentId}.{$piiType}", [
            'value' => $formatted,
            'revealed_at' => now()->toIso8601String(),
        ]);

        $this->refreshRecentPiiLogs();

        $this->dispatch('rector-insights:pii-revealed', [
            'studentId' => $studentId,
            'piiType' => $piiType,
        ]);
    }

    public function hidePii(int $studentId, string $piiType): void
    {
        data_forget($this->piiRevealState, "{$studentId}.{$piiType}");
        $this->dispatch('rector-insights:pii-hidden', [
            'studentId' => $studentId,
            'piiType' => $piiType,
        ]);
    }

    protected function resolvePiiValue(Student $student, string $piiType): mixed
    {
        return match ($piiType) {
            'phone' => $student->user?->phone,
            'guardian' => $student->guardian,
            'medical' => $student->medical_notes,
            default => null,
        };
    }

    protected function formatPiiValue(mixed $value): string
    {
        if (is_array($value)) {
            return json_encode($value, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        }

        if (is_object($value)) {
            return json_encode((array) $value, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        }

        return (string) $value;
    }

    public function registerScreenshotAttempt(): void
    {
        AuditLog::create([
            'user_id' => Auth::id(),
            'action' => 'insights.screenshot_attempt',
            'meta' => [
                'page' => 'rector_insights',
                'attempted_at' => now()->toIso8601String(),
            ],
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);

        Notification::make()
            ->warning()
            ->title('Screenshot blocked')
            ->body('Sensitive insights are protected. Screenshot attempts are recorded.')
            ->seconds(5)
            ->send();

        $this->dispatch('rector-insights:blur-sensitive');
    }
}


