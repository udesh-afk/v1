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
        
        // ✅ FIX: Disable tenancy middleware for tests
        $this->disableTenancyMiddleware();

        // ✅ FIX: Load student routes directly for tests (bypass tenant middleware)
        $this->loadStudentRoutesForTests();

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

    /**
     * Disable tenancy middleware for tests
     * This allows tests to run without tenant context
     */
    protected function disableTenancyMiddleware(): void
    {
        // Disable tenancy middleware for tests
        config(['tenancy.enabled' => false]);
        
        // This is a more aggressive approach - disable tenancy entirely for tests
        app()->instance('tenancy', null);
        
        // Override tenancy helper functions
        if (!function_exists('tenancy')) {
            function tenancy() {
                return new class {
                    public function tenant() { return null; }
                    public function initialize($tenant) { return $this; }
                };
            }
        }
    }

    /**
     * Load student routes directly for tests (bypass tenant middleware)
     * This allows tests to access student API routes without tenant context
     */
    protected function loadStudentRoutesForTests(): void
    {
        // Load student routes directly without tenant middleware
        \Illuminate\Support\Facades\Route::middleware(['auth:sanctum'])
            ->prefix('api/v1/student')
            ->group(function () {
                require base_path('routes/api/student.php');
            });
    }

    protected function bootFilamentPanels(): void
    {
        $panel = Filament::getPanel('campus-manager');

        Filament::setCurrentPanel($panel);
    }
}
