<?php

namespace App\Jobs;

use App\Models\Tenant;
use App\Models\User;
use App\Models\Hostel;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SendActivationNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public string $tenantId,
        public ?int $userId,
        public string $role,
        public string $scope, // 'tenant' or 'hostel' or 'contact'
        public ?int $hostelId = null,
        public ?string $phone = null,
        public ?string $email = null,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $tenant = Tenant::find($this->tenantId);
        if (!$tenant) {
            return;
        }

        $user = $this->userId ? User::find($this->userId) : null;
        $hostel = $this->hostelId ? Hostel::find($this->hostelId) : null;

        // Determine recipient
        $recipientPhone = $this->phone ?? $user?->phone;
        $recipientEmail = $this->email ?? $user?->email;

        if (!$recipientPhone) {
            Log::warning('No phone number for activation notification', [
                'tenant_id' => $this->tenantId,
                'user_id' => $this->userId,
                'role' => $this->role,
            ]);
            return;
        }

        // Build message
        $roleLabel = ucwords(str_replace('_', ' ', $this->role));
        $scopeLabel = $this->scope === 'tenant' 
            ? "all hostels under {$tenant->name}"
            : ($hostel ? "{$hostel->name}" : "your assigned hostel");

        $message = "You've been assigned as {$roleLabel} for {$tenant->name} ({$scopeLabel}). ";
        $message .= "Login with your mobile number to receive OTP. ";
        $message .= "Web: " . config('app.url') . "/admin";
        if ($this->role !== 'college_mgmt') {
            $message .= " | Staff App: Download from app store";
        }

        // Send SMS
        $smsSent = $this->sendSms($recipientPhone, $message);

        // Send Email (if available and for College Mgmt)
        if ($recipientEmail && ($this->role === 'college_mgmt' || $this->role === 'rector_contact')) {
            $this->sendEmail($recipientEmail, $roleLabel, $tenant, $message);
        }

        // Log notification
        DB::table('notification_logs')->insert([
            'tenant_id' => $this->tenantId,
            'recipient' => $recipientPhone,
            'channel' => 'sms',
            'template' => 'activation_assignment',
            'payload_json' => json_encode([
                'role' => $this->role,
                'scope' => $this->scope,
                'hostel_id' => $this->hostelId,
                'user_id' => $this->userId,
            ]),
            'status' => $smsSent ? 'sent' : 'failed',
            'sent_at' => $smsSent ? now() : null,
            'created_at' => now(),
        ]);

        if ($recipientEmail) {
            DB::table('notification_logs')->insert([
                'tenant_id' => $this->tenantId,
                'recipient' => $recipientEmail,
                'channel' => 'email',
                'template' => 'activation_assignment',
                'payload_json' => json_encode([
                    'role' => $this->role,
                    'scope' => $this->scope,
                    'user_id' => $this->userId,
                ]),
                'status' => 'sent',
                'sent_at' => now(),
                'created_at' => now(),
            ]);
        }
    }

    protected function sendSms(string $phone, string $message): bool
    {
        $apiKey = config('services.msg91.key');
        
        if (!$apiKey || !config('services.msg91.enabled')) {
            // Log for development
            Log::info('Activation SMS (MSG91 not configured)', [
                'to' => substr($phone, -4),
                'message' => substr($message, 0, 50) . '...',
            ]);
            return true; // Return true in dev to not block activation
        }

        try {
            $response = Http::post('https://api.msg91.com/api/v5/flow/', [
                'template_id' => config('services.msg91.template_id'),
                'short_url' => '0',
                'recipients' => [
                    [
                        'mobiles' => $phone,
                        'var' => [
                            'message' => $message,
                        ],
                    ],
                ],
            ], [
                'authkey' => $apiKey,
                'Content-Type' => 'application/json',
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            Log::error('Failed to send activation SMS', [
                'phone' => substr($phone, -4),
                'error' => $e->getMessage(),
            ]);
            return false;
        }
    }

    protected function sendEmail(string $email, string $roleLabel, Tenant $tenant, string $message): bool
    {
        // TODO: Implement SendGrid email sending
        Log::info('Activation Email (SendGrid not configured)', [
            'to' => $email,
            'role' => $roleLabel,
            'tenant' => $tenant->name,
        ]);
        return true;
    }
}

