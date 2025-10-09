<?php

namespace App\Console\Commands;

use App\Domain\Billing\Models\Payment;
use Illuminate\Console\Command;

class ExpirePaymentsCommand extends Command
{
    protected $signature = 'app:expire-payments';

    protected $description = 'Mark payment requests as expired when they pass their due date';

    public function handle(): int
    {
        $this->info('Checking for expired payments...');

        // Find all Sent payments where due_at has passed
        $expiredCount = Payment::where('status', 'Sent')
            ->where('due_at', '<', now())
            ->update([
                'status' => 'Expired',
                'updated_at' => now(),
            ]);

        $this->info("Expired {$expiredCount} payment requests");

        return Command::SUCCESS;
    }
}

