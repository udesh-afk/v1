<?php

namespace App\Console\Commands;

use App\Jobs\ExpireOutPassesJob;
use Illuminate\Console\Command;

class ExpireOutPassesCommand extends Command
{
    protected $signature = 'outpass:expire {--sync : Run synchronously instead of dispatching job}';

    protected $description = 'Expire approved outpasses that have passed their valid_until time';

    public function handle(): int
    {
        $this->info('Starting outpass expiry process...');

        if ($this->option('sync')) {
            // Run synchronously for immediate execution
            $job = new ExpireOutPassesJob(app(\App\Services\OutPassExpiryService::class));
            $job->handle();
            $this->info('Outpass expiry completed synchronously.');
        } else {
            // Dispatch job for background processing
            ExpireOutPassesJob::dispatch();
            $this->info('Outpass expiry job dispatched to queue.');
        }

        return Command::SUCCESS;
    }
}
