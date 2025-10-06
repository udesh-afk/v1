<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AdminPanelAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_access_admin_panel()
    {
        // Create test data
        $tenant = Tenant::factory()->create();
        $user = User::factory()->superAdmin()->create(['tenant_id' => $tenant->id]);
        
        // Assign Super Admin role
        $superAdminRole = Role::firstOrCreate(['name' => 'Super Admin']);
        $user->assignRole($superAdminRole);
        
        // Debug: Check if user has role
        $this->assertTrue($user->hasRole('Super Admin'));
        
        // Test access
        $response = $this->actingAs($user, 'web')->get('/admin');
        
        // Debug: Check response
        if ($response->getStatusCode() !== 200) {
            echo "Response status: " . $response->getStatusCode() . PHP_EOL;
            echo "Response content: " . $response->getContent() . PHP_EOL;
        }
        
        $response->assertStatus(200);
    }

    public function test_non_super_admin_cannot_access_admin_panel()
    {
        // Create test data
        $tenant = Tenant::factory()->create();
        $user = User::factory()->guard()->create(['tenant_id' => $tenant->id]);
        
        // Assign Guard role
        $guardRole = Role::firstOrCreate(['name' => 'Guard']);
        $user->assignRole($guardRole);
        
        // Test access
        $response = $this->actingAs($user, 'web')->get('/admin');
        
        $response->assertStatus(403);
    }
}
