<?php

namespace Tests;

use App\Providers\Filament\CampusManagerPanelProvider;
use Filament\Facades\Filament;
use Filament\Panel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Foundation\Testing\WithFaker;

abstract class TestCase extends BaseTestCase
{
    use CreatesApplication;
    use RefreshDatabase;
    use WithFaker;

    protected function setUp(): void
    {
        parent::setUp();

        if (empty(config('app.key'))) {
            config(['app.key' => 'base64:'.base64_encode(random_bytes(32))]);
        }

        config()->set('auth.defaults.guard', 'sanctum');

        // ✅ FIX: Disable tenant database creation during tests
        // PostgreSQL doesn't allow CREATE DATABASE inside transactions
        $this->disableTenantDatabaseCreation();

        // Seed minimal test data (roles, permissions, tenant, campus, hostel)
        $this->seed(\Tests\Seeds\TestBootstrapSeeder::class);

        $this->bootFilamentPanels();
    }

    /**
     * Disable automatic tenant database creation for tests
     * This prevents PostgreSQL "CREATE DATABASE cannot run inside a transaction block" errors
     */
    protected function disableTenantDatabaseCreation(): void
    {
        // Unbind the tenant creation jobs that try to create databases
        \Illuminate\Support\Facades\Event::forget(\Stancl\Tenancy\Events\TenantCreated::class);
        \Illuminate\Support\Facades\Event::forget(\Stancl\Tenancy\Events\TenantDeleted::class);
        
        // Instead, we'll use the central database for tenant data during tests
        // All tenant models will work with the central test database
    }

    protected function bootFilamentPanels(): void
    {
        $panel = Filament::getPanel('campus-manager');

        Filament::setCurrentPanel($panel);
    }
}
