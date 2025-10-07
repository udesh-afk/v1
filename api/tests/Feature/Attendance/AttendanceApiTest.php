<?php

namespace Tests\Feature\Attendance;

use App\Domain\Attendance\Models\AttendanceSession;
use App\Models\Hostel;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AttendanceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_warden_can_get_today_session(): void
    {
        // Disable legacy soft-kill for this test
        config(['features.attendance_legacy_softkill' => false]);
        
        // Create roles
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Warden', 'guard_name' => 'web']);
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Warden', 'guard_name' => 'sanctum']);

        $tenant = Tenant::factory()->create();
        $hostel = Hostel::factory()->create([
            'tenant_id' => $tenant->id,
            'curfew_time' => '22:30:00',
        ]);

        $warden = User::factory()->create(['tenant_id' => $tenant->id]);
        $warden->assignRole('Warden');

        // Create session
        $session = AttendanceSession::factory()->create([
            'tenant_id' => $tenant->id,
            'hostel_id' => $hostel->id,
            'kind' => 'night_check',
            'status' => 'Open',
            'scheduled_at' => Carbon::now('Asia/Kolkata'),
            'metadata' => [
                'open_at' => Carbon::now('Asia/Kolkata')->subHour()->toISOString(),
                'close_at' => Carbon::now('Asia/Kolkata')->addHour()->toISOString(),
                'session_date' => Carbon::now('Asia/Kolkata')->toDateString(),
            ],
        ]);

        Sanctum::actingAs($warden, ['*']);

        $response = $this->getJson('/api/v1/attendance/today');

        $response->assertOk()
            ->assertJson([
                'id' => $session->id,
                'hostel_id' => $session->hostel_id,
                'status' => 'Open',
            ]);
    }

    public function test_warden_can_get_rooms_for_session(): void
    {
        // Disable legacy soft-kill for this test
        config(['features.attendance_legacy_softkill' => false]);
        
        // Create roles
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Warden', 'guard_name' => 'web']);
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Warden', 'guard_name' => 'sanctum']);

        $tenant = Tenant::factory()->create();
        $hostel = Hostel::factory()->create([
            'tenant_id' => $tenant->id,
            'curfew_time' => '22:30:00',
        ]);

        $warden = User::factory()->create(['tenant_id' => $tenant->id]);
        $warden->assignRole('Warden');

        // Create session
        $session = AttendanceSession::factory()->create([
            'tenant_id' => $tenant->id,
            'hostel_id' => $hostel->id,
            'kind' => 'night_check',
            'status' => 'Open',
        ]);

        Sanctum::actingAs($warden, ['*']);

        $response = $this->getJson("/api/v1/attendance/room/{$session->id}/1");

        $response->assertOk();
        $this->assertIsArray($response->json());
    }

    public function test_student_cannot_access_attendance_apis(): void
    {
        // Disable legacy soft-kill for this test
        config(['features.attendance_legacy_softkill' => false]);
        
        // Create roles
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Student', 'guard_name' => 'web']);
        \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Student', 'guard_name' => 'sanctum']);

        $tenant = Tenant::factory()->create();
        $hostel = Hostel::factory()->create([
            'tenant_id' => $tenant->id,
            'curfew_time' => '22:30:00',
        ]);

        $student = User::factory()->create(['tenant_id' => $tenant->id]);
        $student->assignRole('Student');

        // Create session
        $session = AttendanceSession::factory()->create([
            'tenant_id' => $tenant->id,
            'hostel_id' => $hostel->id,
            'kind' => 'night_check',
            'status' => 'Open',
        ]);

        Sanctum::actingAs($student, ['*']);

        $response = $this->getJson('/api/v1/attendance/today');
        $response->assertStatus(403);

        $response = $this->getJson("/api/v1/attendance/room/{$session->id}/1");
        $response->assertStatus(403);
    }
}
