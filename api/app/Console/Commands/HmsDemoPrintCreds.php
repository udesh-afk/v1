<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class HmsDemoPrintCreds extends Command
{
    protected $signature = 'hms:demo:print-creds';

    protected $description = 'Print demo login credentials';

    public function handle(): int
    {
        $this->info('=== MAP-HMS Demo Credentials ===');
        $this->newLine();

        $credentials = [
            ['Role', 'Email', 'Phone', 'Password', 'Panel'],
            ['Super Admin', 'super@demo.map.ac.in', '+919900000001', 'demo123', 'Web (Admin)'],
            ['Campus Manager', 'campus@demo.map.ac.in', '+919900000002', 'demo123', 'Web (Campus)'],
            ['Rector', 'rector@demo.map.ac.in', '+919900000003', 'demo123', 'Web + Mobile'],
            ['Warden H1', 'warden.h1@demo.map.ac.in', '+919900000004', 'demo123', 'Mobile'],
            ['Warden H2', 'warden.h2@demo.map.ac.in', '+919900000005', 'demo123', 'Mobile'],
            ['HK Supervisor', 'hk@demo.map.ac.in', '+919900000006', 'demo123', 'Mobile'],
            ['RM Supervisor', 'rm@demo.map.ac.in', '+919900000007', 'demo123', 'Mobile'],
            ['Guard', 'guard@demo.map.ac.in', '+919900000008', 'demo123', 'Mobile (Guard App)'],
            ['Laundry Manager', 'laundry@demo.map.ac.in', '+919900000009', 'demo123', 'Mobile'],
            ['Sports Manager', 'sports@demo.map.ac.in', '+919900000010', 'demo123', 'Mobile'],
        ];

        $this->table($credentials[0], array_slice($credentials, 1));

        $this->newLine();
        $this->info('Web Admin Panel: http://localhost:8000/admin');
        $this->info('Web Campus Panel: http://localhost:8000/campus-manager');
        $this->info('API Base URL: http://localhost:8000/api/v1');

        $this->newLine();
        $this->info('Students: 150 total (75 per hostel)');
        $this->info('Sample Student Phone: +919901000001 (password: demo123)');

        return 0;
    }
}

