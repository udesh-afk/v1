<?php

namespace App\Console\Commands;

use App\Domain\Billing\Models\Payment;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class SendPaymentRemindersCommand extends Command
{
    protected $signature = 'app:send-payment-reminders';

    protected $description = 'Send payment reminders 24h before due and at due time';

    public function handle(): int
    {
        $this->info('Sending payment reminders...');

        $remindersSent = 0;

        // Find payments due in 24 hours (±1 hour window)
        $paymentsDueSoon = Payment::where('status', 'Sent')
            ->whereBetween('due_at', [now()->addHours(23), now()->addHours(25)])
            ->get();

        foreach ($paymentsDueSoon as $payment) {
            // Check if 24h reminder already sent
            $reminderSent = $payment->metadata['reminder_24h_sent'] ?? false;
            
            if (!$reminderSent) {
                $this->sendReminder($payment, '24_hours_before');
                
                $payment->update([
                    'metadata' => array_merge($payment->metadata ?? [], [
                        'reminder_24h_sent' => true,
                        'reminder_24h_sent_at' => now()->toISOString(),
                    ]),
                ]);
                
                $remindersSent++;
            }
        }

        // Find payments due now (±1 hour window)
        $paymentsDueNow = Payment::where('status', 'Sent')
            ->whereBetween('due_at', [now()->subHour(), now()->addHour()])
            ->get();

        foreach ($paymentsDueNow as $payment) {
            // Check if due date reminder already sent
            $reminderSent = $payment->metadata['reminder_due_sent'] ?? false;
            
            if (!$reminderSent) {
                $this->sendReminder($payment, 'due_date');
                
                $payment->update([
                    'metadata' => array_merge($payment->metadata ?? [], [
                        'reminder_due_sent' => true,
                        'reminder_due_sent_at' => now()->toISOString(),
                    ]),
                ]);
                
                $remindersSent++;
            }
        }

        $this->info("Sent {$remindersSent} payment reminders");

        return Command::SUCCESS;
    }

    private function sendReminder(Payment $payment, string $type): void
    {
        // TODO: Implement actual notification sending (Push + Email)
        // For now, just log
        Log::info('Payment reminder sent', [
            'payment_id' => $payment->id,
            'student_id' => $payment->student_id,
            'amount' => $payment->amount_paise,
            'type' => $type,
            'due_at' => $payment->due_at,
        ]);

        $this->info("Reminder sent for payment {$payment->id} (type: {$type})");
    }
}

