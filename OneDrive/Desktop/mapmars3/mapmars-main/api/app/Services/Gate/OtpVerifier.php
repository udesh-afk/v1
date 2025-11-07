<?php

namespace App\Services\Gate;

use App\Models\Student;

class OtpVerifier
{
    /**
     * Verify OTP for a student.
     * 
     * This is a stub implementation that returns true in testing.
     * Later this will be wired to MSG91 or similar OTP service.
     */
    public function check(Student $student, string $otpCode): bool
    {
        // Stub implementation - always returns true for testing
        // TODO: Implement actual OTP verification with MSG91
        return true;
    }
}


