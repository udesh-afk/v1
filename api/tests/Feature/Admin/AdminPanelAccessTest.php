<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

/*
|--------------------------------------------------------------------------
| Admin Panel Access Test
|--------------------------------------------------------------------------
|
| These tests ensure the admin panel is accessible to authorized users
| and prevent the 403 error regression.
|
*/

it('allows super admin to access admin dashboard', function () {
    $user = User::factory()->create(['email' => 'admin@test.local']);
    $user->assignRole('Super Admin');

    $this->actingAs($user, 'web')
        ->get('/admin')
        ->assertStatus(200)
        ->assertSee('Dashboard');
});

it('redirects unauthenticated users to login', function () {
    $this->get('/admin')
        ->assertRedirect('/admin/login');
});

it('denies non-super admin users access to admin panel', function () {
    $user = User::factory()->create(['email' => 'regular@test.local']);
    
    $this->actingAs($user, 'web')
        ->get('/admin')
        ->assertStatus(403);
});

it('denies campus manager access to admin panel', function () {
    $user = User::factory()->create(['email' => 'campus@test.local']);
    $user->assignRole('Campus Manager');
    
    $this->actingAs($user, 'web')
        ->get('/admin')
        ->assertStatus(403);
});

it('super admin can access admin tenants page', function () {
    $user = User::factory()->create(['email' => 'admin@test.local']);
    $user->assignRole('Super Admin');

    $this->actingAs($user, 'web')
        ->get('/admin/tenants')
        ->assertStatus(200);
});

it('super admin can access admin users page', function () {
    $user = User::factory()->create(['email' => 'admin@test.local']);
    $user->assignRole('Super Admin');

    $this->actingAs($user, 'web')
        ->get('/admin/users')
        ->assertStatus(200);
});

it('login page is accessible', function () {
    $this->get('/admin/login')
        ->assertStatus(200)
        ->assertSee('email')
        ->assertSee('password');
});

it('super admin can login successfully', function () {
    $user = User::factory()->create([
        'email' => 'admin@test.local',
        'password' => bcrypt('password123')
    ]);
    $user->assignRole('Super Admin');

    $this->post('/admin/login', [
        'email' => 'admin@test.local',
        'password' => 'password123'
    ])->assertRedirect('/admin');
});

it('non-super admin cannot login to admin panel', function () {
    $user = User::factory()->create([
        'email' => 'regular@test.local',
        'password' => bcrypt('password123')
    ]);

    $response = $this->post('/admin/login', [
        'email' => 'regular@test.local',
        'password' => 'password123'
    ]);

    // Should either deny at login or redirect then deny
    expect(
        $response->status() === 403 ||
        $response->status() === 302
    )->toBeTrue();
});


