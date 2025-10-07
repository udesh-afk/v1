<?php

namespace App\Jobs\Attendance;

use App\Domain\Attendance\Models\AttendanceSessionV2;
use App\Models\Hostel;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;

class OpenSessionsJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        private readonly ?string $date = null
    ) {}

    public function handle(): void
    {
        $sessionDate = $this->date ? Carbon::parse($this->date)->toDateString() : now('Asia/Kolkata')->toDateString();
        
        // Get all hostels
        $hostels = Hostel::all();
        
        foreach ($hostels as $hostel) {
            // Create session if it doesn't exist
            $session = AttendanceSessionV2::firstOrCreate(
                [
                    'tenant_id' => $hostel->tenant_id,
                    'hostel_id' => $hostel->id,
                    'session_date' => $sessionDate,
                ],
                [
                    'tenant_id' => $hostel->tenant_id,
                    'status' => 'scheduled',
                    'scheduled_at' => Carbon::parse($sessionDate)->setTime(19, 0), // 7 PM default
                    'metadata' => [
                        'window' => [
                            'start' => Carbon::parse($sessionDate)->setTime(19, 0)->toISOString(),
                            'end' => Carbon::parse($sessionDate)->setTime(21, 0)->toISOString(),
                        ]
                    ]
                ]
            );
            
            // Update metadata if session already existed
            if (!$session->wasRecentlyCreated) {
                $session->update([
                    'metadata' => array_merge($session->metadata ?? [], [
                        'window' => [
                            'start' => Carbon::parse($sessionDate)->setTime(19, 0)->toISOString(),
                            'end' => Carbon::parse($sessionDate)->setTime(21, 0)->toISOString(),
                        ]
                    ])
                ]);
            }
        }
    }
}
