<?php

use App\Jobs\AttendanceCloseJob;
use App\Jobs\AttendanceEnsureTodayJob;
use App\Jobs\Attendance\OpenSessionsJob;
use App\Jobs\Attendance\ActivateSessionsJob;
use App\Jobs\Attendance\CloseSessionsJob;
use App\Jobs\ChecklistAutoCreateDailyJob;
use App\Jobs\ChecklistEscalationJob;
use App\Jobs\ChecklistReminderJob;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::job(new AttendanceEnsureTodayJob())->everyFifteenMinutes();
Schedule::job(new AttendanceCloseJob(app(\App\Services\AuditLogger::class)))->everyFifteenMinutes();
Schedule::job(new ChecklistAutoCreateDailyJob())->dailyAt('05:00')->timezone('Asia/Kolkata');
Schedule::job(new ChecklistReminderJob())->everyFifteenMinutes();
Schedule::job(new ChecklistEscalationJob())->everyFifteenMinutes();

// Attendance V2 Scheduling
Schedule::job(new OpenSessionsJob())->timezone('Asia/Kolkata')->dailyAt('17:30');
Schedule::job(new ActivateSessionsJob())->timezone('Asia/Kolkata')->everyFiveMinutes();
Schedule::job(new CloseSessionsJob(app(\App\Services\AuditLogger::class)))->timezone('Asia/Kolkata')->hourly();
