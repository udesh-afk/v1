<?php

namespace App\Filament\CampusManager\Resources\AttendanceSessionResource\Pages;

use App\Filament\CampusManager\Resources\AttendanceSessionResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListAttendanceSessions extends ListRecords
{
    protected static string $resource = AttendanceSessionResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // No create action - sessions are created by jobs
        ];
    }

    public function getTitle(): string
    {
        return 'Today\'s Attendance Sessions';
    }
}
