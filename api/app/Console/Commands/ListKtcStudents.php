<?php

namespace App\Console\Commands;

use App\Models\Tenant;
use App\Models\User;
use App\Models\Student;
use Illuminate\Console\Command;

class ListKtcStudents extends Command
{
    protected $signature = 'ktc:list-students {--format=table : Output format: table, json, csv}';
    protected $description = 'List all KTC students with detailed information';

    public function handle(): int
    {
        // Find KTC tenant
        $tenant = Tenant::where('code', 'KTC')->first();

        if (!$tenant) {
            $this->error('❌ KTC tenant not found!');
            return 1;
        }

        // Initialize tenancy
        tenancy()->initialize($tenant);

        // Get all students for KTC
        $students = Student::where('tenant_id', $tenant->id)
            ->with(['user'])
            ->orderBy('roll_no')
            ->get();

        if ($students->isEmpty()) {
            $this->warn('⚠️  No students found for KTC tenant.');
            return 0;
        }

        $format = $this->option('format');

        if ($format === 'json') {
            $this->outputJson($students);
        } elseif ($format === 'csv') {
            $this->outputCsv($students);
        } else {
            $this->outputTable($students);
        }

        return 0;
    }

    private function outputTable($students): void
    {
        $this->info('📊 KTC Students List');
        $this->info('===================');
        $this->newLine();

        $data = [];
        foreach ($students as $index => $student) {
            $user = User::on('pgsql')->find($student->user_id);
            
            $data[] = [
                '#' => $index + 1,
                'Name' => $user ? $user->name : 'N/A',
                'Phone' => $user ? $user->phone : 'N/A',
                'Email' => $user ? ($user->email ?? 'N/A') : 'N/A',
                'Roll No' => $student->roll_no ?? 'N/A',
                'Student UID' => $student->student_uid ?? 'N/A',
                'Program' => $student->program ?? 'N/A',
                'Year' => $student->year_of_study ?? 'N/A',
                'Hostel ID' => $student->hostel_id ?? 'N/A',
                'User ID' => $student->user_id ?? 'N/A',
                'Status' => $user ? ($user->is_active ? 'Active' : 'Inactive') : 'N/A',
            ];
        }

        $this->table(
            ['#', 'Name', 'Phone', 'Email', 'Roll No', 'Student UID', 'Program', 'Year', 'Hostel ID', 'User ID', 'Status'],
            $data
        );

        $this->newLine();
        $this->info("Total Students: {$students->count()}");
    }

    private function outputJson($students): void
    {
        $data = [];
        foreach ($students as $student) {
            $user = User::on('pgsql')->find($student->user_id);
            
            $data[] = [
                'id' => $student->id,
                'user_id' => $student->user_id,
                'name' => $user ? $user->name : null,
                'phone' => $user ? $user->phone : null,
                'email' => $user ? $user->email : null,
                'roll_no' => $student->roll_no,
                'student_uid' => $student->student_uid,
                'map_student_id' => $student->map_student_id,
                'program' => $student->program,
                'year_of_study' => $student->year_of_study,
                'admission_year' => $student->admission_year,
                'hostel_id' => $student->hostel_id,
                'hostel_fee_paid' => $student->hostel_fee_paid,
                'is_active' => $user ? $user->is_active : null,
                'status' => $user ? $user->status : null,
                'created_at' => $student->created_at?->toISOString(),
                'updated_at' => $student->updated_at?->toISOString(),
            ];
        }

        $this->line(json_encode($data, JSON_PRETTY_PRINT));
    }

    private function outputCsv($students): void
    {
        $this->line('Name,Phone,Email,Roll No,Student UID,Program,Year,Hostel ID,User ID,Status');
        
        foreach ($students as $student) {
            $user = User::on('pgsql')->find($student->user_id);
            
            $name = $user ? $user->name : 'N/A';
            $phone = $user ? $user->phone : 'N/A';
            $email = $user ? ($user->email ?? 'N/A') : 'N/A';
            $rollNo = $student->roll_no ?? 'N/A';
            $studentUid = $student->student_uid ?? 'N/A';
            $program = $student->program ?? 'N/A';
            $year = $student->year_of_study ?? 'N/A';
            $hostelId = $student->hostel_id ?? 'N/A';
            $userId = $student->user_id ?? 'N/A';
            $status = $user ? ($user->is_active ? 'Active' : 'Inactive') : 'N/A';
            
            // Escape CSV values
            $name = '"' . str_replace('"', '""', $name) . '"';
            $email = '"' . str_replace('"', '""', $email) . '"';
            
            $this->line("{$name},{$phone},{$email},{$rollNo},{$studentUid},{$program},{$year},{$hostelId},{$userId},{$status}");
        }
    }
}

