<?php

namespace App\Console\Commands;

use App\Models\Tenant;
use App\Models\User;
use App\Models\Student;
use App\Policies\Auth\LoginPolicy;
use Illuminate\Console\Command;

class CheckKtcStudentsLogin extends Command
{
    protected $signature = 'ktc:check-students-login';
    protected $description = 'Check if all KTC students can login to the mobile app';

    public function handle(): int
    {
        $this->info('🔍 Checking KTC Students Login Status');
        $this->info('=====================================');
        $this->newLine();

        // Find KTC tenant
        $tenant = Tenant::where('code', 'KTC')->first();

        if (!$tenant) {
            $this->error('❌ KTC tenant not found!');
            return 1;
        }

        $this->info("✅ Found tenant: {$tenant->name} ({$tenant->code})");
        $this->line("   Tenant ID: {$tenant->id}");
        $this->line("   Status: " . ($tenant->status instanceof \App\Enums\TenantStatus ? $tenant->status->value : (string)$tenant->status));
        $this->line("   Can Access: " . ($tenant->canAccess() ? 'Yes ✅' : 'No ❌'));
        $this->newLine();

        // Initialize tenancy
        tenancy()->initialize($tenant);

        // Get all students for KTC
        $students = Student::where('tenant_id', $tenant->id)->get();

        $this->info("📊 Found {$students->count()} students");
        $this->newLine();

        if ($students->isEmpty()) {
            $this->warn('⚠️  No students found for KTC tenant.');
            return 0;
        }

        $loginPolicy = new LoginPolicy();
        $canLoginCount = 0;
        $cannotLoginCount = 0;
        $issues = [];

        $this->info('Checking each student...');
        $this->line(str_repeat('-', 80));

        foreach ($students as $index => $student) {
            $user = User::on('pgsql')->find($student->user_id);
            $studentNum = $index + 1;
            
            if (!$user) {
                $rollNo = $student->roll_no ?? 'N/A';
                $this->error("❌ [{$studentNum}] {$rollNo}: User not found (user_id: {$student->user_id})");
                $cannotLoginCount++;
                $issues[] = [
                    'student' => $rollNo,
                    'issue' => 'User account not found',
                    'user_id' => $student->user_id,
                ];
                continue;
            }
            
            $canLogin = $loginPolicy->attempt($user);
            $status = $canLogin ? '✅' : '❌';
            
            $email = $user->email ?? 'N/A';
            $rollNo = $student->roll_no ?? 'N/A';
            $tenantId = $user->tenant_id ?? 'NULL';
            $userStatus = $user->status ?? 'N/A';
            
            $this->line("{$status} [{$studentNum}] {$user->name}");
            $this->line("   Phone: {$user->phone}");
            $this->line("   Email: {$email}");
            $this->line("   Roll No: {$rollNo}");
            $this->line("   User ID: {$user->id}");
            $this->line("   Tenant ID: {$tenantId}");
            $this->line("   Status: {$userStatus}");
            $this->line("   Is Active: " . ($user->is_active ? 'Yes' : 'No'));
            $this->line("   Archived: " . ($user->archived ? 'Yes ⚠️' : 'No'));
            
            // Check roles
            $roles = $user->roles->pluck('name')->toArray();
            $this->line("   Roles: " . (empty($roles) ? 'NONE ⚠️' : implode(', ', $roles)));
            
            // Check tenant match
            $tenantMatch = ($user->tenant_id === $tenant->id);
            $this->line("   Tenant Match: " . ($tenantMatch ? 'Yes ✅' : 'No ❌'));
            
            // Check LoginPolicy
            $this->line("   LoginPolicy: " . ($canLogin ? 'Allowed ✅' : 'Blocked ❌'));
            
            if (!$canLogin) {
                // Determine why
                $reasons = [];
                if ($user->archived) {
                    $reasons[] = 'User is archived';
                }
                if (!$tenantMatch) {
                    $reasons[] = 'Tenant ID mismatch';
                }
                if (empty($roles) || !$user->hasRole('Student')) {
                    $reasons[] = 'Missing Student role';
                }
                if ($user->tenant_id === null) {
                    $reasons[] = 'No tenant_id assigned';
                }
                
                $this->warn("   ⚠️  Issues: " . implode(', ', $reasons));
                
                $issues[] = [
                    'student' => $user->name,
                    'phone' => $user->phone,
                    'roll_no' => $rollNo,
                    'issues' => $reasons,
                ];
            }
            
            $this->newLine();
            
            if ($canLogin) {
                $canLoginCount++;
            } else {
                $cannotLoginCount++;
            }
        }

        $this->line(str_repeat('=', 80));
        $this->info('📊 SUMMARY');
        $this->line(str_repeat('=', 80));
        $this->line("Total Students: {$students->count()}");
        $this->line("Can Login: {$canLoginCount} ✅");
        $this->line("Cannot Login: {$cannotLoginCount} ❌");
        $this->newLine();

        if (!empty($issues)) {
            $this->warn('⚠️  ISSUES FOUND:');
            $this->line(str_repeat('-', 80));
            foreach ($issues as $issue) {
                $phone = $issue['phone'] ?? 'N/A';
                $this->line("• {$issue['student']} ({$phone})");
                if (isset($issue['issues'])) {
                    foreach ($issue['issues'] as $reason) {
                        $this->line("  - {$reason}");
                    }
                } else {
                    $this->line("  - {$issue['issue']}");
                }
                $this->newLine();
            }
        }

        $this->info('✅ Check complete!');
        return 0;
    }
}

