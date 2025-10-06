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

        // Seed minimal test data (roles, permissions, tenant, campus, hostel)
        $this->seed(\Tests\Seeds\TestBootstrapSeeder::class);

        $this->bootFilamentPanels();
    }

    protected function bootFilamentPanels(): void
    {
        $panel = Filament::getPanel('campus-manager');

        Filament::setCurrentPanel($panel);
    }
}
