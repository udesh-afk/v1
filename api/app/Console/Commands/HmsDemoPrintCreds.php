<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class HmsDemoPrintCreds extends Command
{
    protected $signature = 'hms:demo:print-creds';

    protected $description = 'Print demo login credentials';

    public function handle(): int
    {
        $this->info('🔑 MAP-HMS Demo Credentials');
        $this->newLine();

        // Get all demo users
        $users = User::whereHas('roles')->get();

        if ($users->isEmpty()) {
            $this->error('No demo users found. Run: php artisan hms:demo:reset --fresh');
            return 1;
        }

        $this->info('📧 Staff Login Credentials');
        $this->info('All staff accounts use password: demo123');
        $this->newLine();

        $staffData = [];
        foreach ($users as $user) {
            $role = $user->roles->first()?->name ?? 'No Role';
            $panel = $this->getPanelUrl($role);
            
            $staffData[] = [
                $role,
                $user->email,
                $user->phone,
                $panel,
            ];
        }

        $this->table(
            ['Role', 'Email', 'Phone', 'Panel'],
            $staffData
        );

        $this->newLine();
        $this->info('🎓 Student Login Credentials');
        $this->info('Sample student accounts (password: demo123):');
        
        // Get sample students
        $students = \App\Models\Student::take(5)->get();
        if ($students->isNotEmpty()) {
            $studentData = [];
            foreach ($students as $student) {
                $studentData[] = [
                    $student->student_uid,
                    $student->name,
                    $student->phone,
                    $student->hostel->name ?? 'N/A',
                    $student->currentRoom?->full_address ?? 'N/A',
                ];
            }
            
            $this->table(
                ['Student ID', 'Name', 'Phone', 'Hostel', 'Room'],
                $studentData
            );
        }

        $this->newLine();
        $this->info('🌐 Access URLs');
        $this->line('• Admin Panel: http://localhost:8000/admin');
        $this->line('• Campus Manager Panel: http://localhost:8000/campus-manager');
        $this->line('• API Base URL: http://localhost:8000/api/v1');

        $this->newLine();
        $this->info('📱 Mobile Testing');
        $this->line('• Device UUIDs: DEMO-TABLET-01, DEMO-TABLET-02');
        $this->line('• All feature add-ons enabled (Security, Sports, Laundry)');

        return 0;
    }

    private function getPanelUrl(string $role): string
    {
        return match ($role) {
            'Super Admin', 'Rector' => '/admin',
            'Campus Manager' => '/campus-manager',
            default => '/mobile',
        };
    }
}