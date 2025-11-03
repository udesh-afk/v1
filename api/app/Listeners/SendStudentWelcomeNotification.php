<?php

namespace App\Listeners;

use App\Events\StudentActivated;
use App\Services\AuditLogger;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class SendStudentWelcomeNotification implements ShouldQueue
{
    use InteractsWithQueue;

    /**
     * Handle the event.
     * 
     * Sends welcome SMS with OTP for first login when student is activated.
     * Implements PRD §4.2: "Activate N → Welcome SMS with OTP login"
     */
    public function handle(StudentActivated $event): void
    {
        $student = $event->student;
        $user = $student->user;
        
        if (!$user || !$user->phone) {
            Log::warning('Cannot send welcome SMS - no phone', [
                'student_id' => $student->id,
                'user_id' => $user->id ?? null,
            ]);
            return;
        }
        
        try {
            // Generate OTP for first login
            $otp = sprintf('%06d', mt_rand(0, 999999));
            $cacheKey = "otp:login:{$user->id}";
            Cache::put($cacheKey, password_hash($otp, PASSWORD_DEFAULT), now()->addMinutes(10));
            
            // Build welcome message
            $message = sprintf(
                "Welcome to %s! Your login OTP is %s. Valid for 10 minutes. Use this OTP to login to your student app.",
                config('app.name', 'MAP-HMS'),
                $otp
            );
            
            // Send welcome SMS (in production, use MSG91)
            // For now, log it (in dev, MSG91 integration will be added later)
            if (app()->environment('production')) {
                // TODO: Integrate MSG91 API for production SMS
                Log::info('Welcome SMS would be sent via MSG91', [
                    'student_id' => $student->id,
                    'user_id' => $user->id,
                    'phone' => $user->phone,
                ]);
            } else {
                // Dev: Log the OTP for testing
                Log::info("Welcome SMS for {$user->phone} ({$user->name}): {$message}");
            }
            
            // Log audit
            if (class_exists(AuditLogger::class)) {
                app(AuditLogger::class)->logEvent('student.welcome_sent', [
                    'student_id' => $student->id,
                    'user_id' => $user->id,
                    'phone' => $user->phone,
                ]);
            }
            
        } catch (\Exception $e) {
            Log::error('Failed to send welcome notification', [
                'student_id' => $student->id,
                'user_id' => $user->id ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }
}
