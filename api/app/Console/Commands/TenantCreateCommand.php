<?php

namespace App\Console\Commands;

use App\Models\Tenant;
use Illuminate\Console\Command;

class TenantCreateCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'tenant:create 
                            {code : Unique tenant code (e.g., jnu, du)}
                            {name : Tenant name (e.g., "Jawaharlal Nehru University")}
                            {--security : Enable Security addon}
                            {--sports : Enable Sports addon}
                            {--laundry : Enable Laundry addon}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create a new tenant with subdomain and database';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $code = $this->argument('code');
        $name = $this->argument('name');

        // Validate code
        if (Tenant::where('code', $code)->exists()) {
            $this->error("❌ Tenant with code '{$code}' already exists!");
            return 1;
        }

        $this->info("Creating tenant: {$name} ({$code})");

        try {
            // Create tenant
            $tenant = Tenant::create([
                'code' => $code,
                'name' => $name,
                'addon_security' => $this->option('security'),
                'addon_sports' => $this->option('sports'),
                'addon_laundry' => $this->option('laundry'),
                'settings' => [
                    'created_via' => 'cli',
                    'created_at' => now()->toISOString(),
                ],
            ]);

            $this->info("✓ Tenant created with UUID: {$tenant->id}");

            // Create subdomain
            $domain = "{$code}.localhost";
            $tenant->domains()->create(['domain' => $domain]);
            $this->info("✓ Subdomain created: {$domain}");

            // Database will be created automatically by TenancyServiceProvider events
            $this->info("✓ Tenant database will be created: tenant_{$tenant->id} (PostgreSQL)");

            // Summary
            $this->newLine();
            $this->info("🎉 Tenant created successfully!");
            $this->table(
                ['Property', 'Value'],
                [
                    ['UUID', $tenant->id],
                    ['Code', $tenant->code],
                    ['Name', $tenant->name],
                    ['Subdomain', $domain],
                    ['Database', "tenant_{$tenant->id} (PostgreSQL)"],
                    ['Security Addon', $tenant->addon_security ? '✓ Enabled' : '✗ Disabled'],
                    ['Sports Addon', $tenant->addon_sports ? '✓ Enabled' : '✗ Disabled'],
                    ['Laundry Addon', $tenant->addon_laundry ? '✓ Enabled' : '✗ Disabled'],
                ]
            );

            $this->newLine();
            $this->info("Next steps:");
            $this->line("  1. Run migrations: php artisan tenants:migrate --tenants={$tenant->id}");
            $this->line("  2. Access API: http://{$domain}:8000/v1/healthz");
            $this->line("  3. Add to /etc/hosts: 127.0.0.1 {$domain}");

            return 0;
        } catch (\Exception $e) {
            $this->error("❌ Failed to create tenant: {$e->getMessage()}");
            return 1;
        }
    }
}

