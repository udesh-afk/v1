<?php

namespace App\Console\Commands;

use App\Models\Tenant;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class TenantListCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'tenant:list';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'List all tenants with their status';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $tenants = Tenant::with('domains')->get();

        if ($tenants->isEmpty()) {
            $this->info("No tenants found. Create one with: php artisan tenant:create");
            return 0;
        }

        $this->info("Found {$tenants->count()} tenant(s):");
        $this->newLine();

        $rows = $tenants->map(function ($tenant) {
            // PostgreSQL: Check if database exists via query
            $dbName = "tenant_{$tenant->id}";
            try {
                $dbExists = DB::select("SELECT 1 FROM pg_database WHERE datname = ?", [$dbName]);
                $dbStatus = !empty($dbExists) ? 'Exists' : 'Not Created';
            } catch (\Exception $e) {
                $dbStatus = 'Unknown';
            }
            $dbSize = 'N/A'; // PostgreSQL database size requires more complex query

            return [
                $tenant->code,
                $tenant->name,
                $tenant->domains->pluck('domain')->implode(', '),
                $dbStatus,
                $dbSize,
                $tenant->addon_security ? '✓' : '✗',
                $tenant->addon_sports ? '✓' : '✗',
                $tenant->addon_laundry ? '✓' : '✗',
            ];
        });

        $this->table(
            ['Code', 'Name', 'Domains', 'DB', 'Size', 'Sec', 'Sport', 'Laun'],
            $rows
        );

        $this->newLine();
        $this->info("Commands:");
        $this->line("  View tenant: php artisan tinker -> Tenant::where('code', 'CODE')->first()");
        $this->line("  Delete tenant: php artisan tenant:delete {code}");
        $this->line("  Migrate tenant: php artisan tenants:migrate --tenants={uuid}");

        return 0;
    }

    /**
     * Format bytes to human readable size.
     */
    protected function formatBytes(int $bytes): string
    {
        if ($bytes < 1024) {
            return $bytes . ' B';
        } elseif ($bytes < 1048576) {
            return round($bytes / 1024, 2) . ' KB';
        } else {
            return round($bytes / 1048576, 2) . ' MB';
        }
    }
}

