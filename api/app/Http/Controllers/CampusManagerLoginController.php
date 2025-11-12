<?php

namespace App\Http\Controllers;

use App\Services\FilamentOtpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use DanHarrin\LivewireRateLimiting\Exceptions\TooManyRequestsException;

class CampusManagerLoginController extends Controller
{
    public function showLoginForm()
    {
        return view('campus-manager.login');
    }

    public function authenticate(Request $request)
    {
        $request->validate([
            'phone' => ['required', 'string', 'regex:/^\+?[1-9]\d{1,14}$/'],
            'otp' => ['required_if:otp_sent,true', 'string', 'size:6', 'regex:/^\d{6}$/'],
        ]);

        $phone = $request->input('phone');
        $tenant = tenant(); // Get current tenant from subdomain

        if (!$tenant) {
            return back()->withErrors([
                'phone' => 'Invalid tenant domain.',
            ])->withInput();
        }

        // If OTP not sent yet, send it
        if (!$request->has('otp_sent') || !$request->boolean('otp_sent')) {
            try {
                $this->rateLimit(5);
            } catch (TooManyRequestsException $exception) {
                return back()->withErrors([
                    'phone' => "Too many attempts. Please try again in {$exception->secondsUntilAvailable} seconds.",
                ])->withInput();
            }

            try {
                $otpService = app(FilamentOtpService::class);
                $otpService->sendOtp($phone, $tenant);

                return back()->with([
                    'otp_sent' => true,
                    'phone' => $phone,
                    'message' => 'A 6-digit OTP has been sent to your phone number.',
                ]);
            } catch (\Exception $e) {
                return back()->withErrors([
                    'phone' => $e->getMessage(),
                ])->withInput();
            }
        }

        // Verify OTP
        try {
            $this->rateLimit(5);
        } catch (TooManyRequestsException $exception) {
            return back()->withErrors([
                'otp' => "Too many attempts. Please try again in {$exception->secondsUntilAvailable} seconds.",
            ])->withInput(['otp_sent' => true, 'phone' => $phone]);
        }

        try {
            $otpService = app(FilamentOtpService::class);
            $user = $otpService->verifyOtp($phone, $request->input('otp'), $tenant);

            Auth::guard('web')->login($user, remember: true);

            session()->regenerate();

            // Check if user has Campus Manager role
            if (!$user->hasRole('Campus Manager')) {
                Auth::logout();
                return back()->withErrors([
                    'otp' => 'You do not have access to the Campus Manager panel. Please contact your administrator.',
                ])->withInput(['otp_sent' => true, 'phone' => $phone]);
            }

            return redirect()->route('filament.campus-manager.pages.dashboard');
        } catch (\Exception $e) {
            return back()->withErrors([
                'otp' => $e->getMessage(),
            ])->withInput(['otp_sent' => true, 'phone' => $phone]);
        }
    }

    protected function rateLimit(int $maxAttempts)
    {
        $key = 'campus-manager-login:' . request()->ip();

        $attempts = cache()->store('database')->get($key, 0);

        if ($attempts >= $maxAttempts) {
            $decayMinutes = 1;
            if (!cache()->store('database')->has($key . ':decay')) {
                cache()->store('database')->put($key . ':decay', now()->addMinutes($decayMinutes)->timestamp, $decayMinutes);
            }

            $decayTime = cache()->store('database')->get($key . ':decay');
            $secondsUntilAvailable = max(0, $decayTime - now()->timestamp);

            throw new TooManyRequestsException('Too many attempts.', $secondsUntilAvailable);
        }

        cache()->store('database')->put($key, $attempts + 1, 60); // 1 minute window
    }
}
