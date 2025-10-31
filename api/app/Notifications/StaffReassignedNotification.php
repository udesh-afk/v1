<?php

namespace App\Notifications;

use App\Models\Hostel;
use App\Models\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Staff Reassigned Notification
 * 
 * Notifies staff member when they are assigned or reassigned to a hostel.
 * Sent via:
 * - Push notification (mobile app)
 * - SMS
 * - Email
 */
class StaffReassignedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $hostel;
    protected $role;
    protected $isCrossTenant;
    protected $oldHostelName;

    /**
     * Create a new notification instance.
     */
    public function __construct(Hostel $hostel, string $role, bool $isCrossTenant = false, ?string $oldHostelName = null)
    {
        $this->hostel = $hostel;
        $this->role = $role;
        $this->isCrossTenant = $isCrossTenant;
        $this->oldHostelName = $oldHostelName;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail']; // Can add 'fcm' for push, 'sms' for SMS
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $tenant = Tenant::find($this->hostel->tenant_id);
        $message = $this->isCrossTenant
            ? "You have been reassigned to a new tenant and hostel"
            : "You have been assigned to a new hostel";

        return (new MailMessage)
                    ->subject('Staff Assignment Update - MAP HMS')
                    ->greeting("Hello {$notifiable->name},")
                    ->line($message)
                    ->line("**Tenant:** {$tenant->name}")
                    ->line("**Hostel:** {$this->hostel->name}")
                    ->line("**Role:** {$this->role}")
                    ->line('Please log in to the Staff App to access your new assignment.')
                    ->action('Open Staff App', url('/'))
                    ->line('If you did not expect this assignment, please contact MAP HMS support.');
    }

    /**
     * Get the array representation of the notification (for database storage).
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $tenant = Tenant::find($this->hostel->tenant_id);
        
        return [
            'type' => 'staff_reassignment',
            'title' => $this->isCrossTenant ? 'Cross-Tenant Reassignment' : 'New Assignment',
            'message' => "You have been assigned to {$tenant->name} - {$this->hostel->name} as {$this->role}",
            'hostel_id' => $this->hostel->id,
            'hostel_name' => $this->hostel->name,
            'tenant_id' => $this->hostel->tenant_id,
            'tenant_name' => $tenant->name,
            'role' => $this->role,
            'is_cross_tenant' => $this->isCrossTenant,
            'old_hostel_name' => $this->oldHostelName,
            'action_url' => url('/'),
            'action_text' => 'Open Staff App',
        ];
    }

    /**
     * Get the FCM (Firebase Cloud Messaging) representation for push notification
     */
    public function toFcm(object $notifiable): array
    {
        $tenant = Tenant::find($this->hostel->tenant_id);
        
        return [
            'title' => 'Assignment Update',
            'body' => "You've been assigned to {$this->hostel->name} as {$this->role}",
            'data' => [
                'type' => 'staff_reassignment',
                'hostel_id' => (string) $this->hostel->id,
                'tenant_id' => (string) $this->hostel->tenant_id,
                'role' => $this->role,
                'force_reauth' => true, // Force user to re-bootstrap
            ],
            'priority' => 'high',
            'sound' => 'default',
        ];
    }

    /**
     * Get the SMS representation
     */
    public function toSms(object $notifiable): string
    {
        $tenant = Tenant::find($this->hostel->tenant_id);
        return "MAP HMS: You have been assigned to {$tenant->name} - {$this->hostel->name} as {$this->role}. Please log in to the Staff App.";
    }
}


