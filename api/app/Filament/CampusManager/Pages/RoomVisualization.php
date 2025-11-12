<?php

namespace App\Filament\CampusManager\Pages;

use App\Models\Hostel;
use App\Models\Room;
use Filament\Pages\Page;
use Illuminate\Support\Facades\Auth;

class RoomVisualization extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-eye';

    protected static string $view = 'filament.campus-manager.pages.room-visualization';

    protected static ?string $navigationGroup = 'Rooms & Allocation';

    protected static ?int $navigationSort = 4;

    protected static ?string $title = 'Room Overview';

    public $selectedHostel = null;
    public $selectedFloor = null;
    public $roomData = [];

    public function mount()
    {
        $this->loadRoomData();
    }

    public function updatedSelectedHostel()
    {
        $this->selectedFloor = null;
        $this->loadRoomData();
    }

    public function updatedSelectedFloor()
    {
        $this->loadRoomData();
    }

    private function loadRoomData()
    {
        $query = Room::with(['beds', 'hostel'])
            ->whereHas('hostel', function ($q) {
                $q->where('campus_id', Auth::user()->campus_id);
            });

        if ($this->selectedHostel) {
            $query->where('hostel_id', $this->selectedHostel);
        }

        if ($this->selectedFloor) {
            $query->where('floor_code', $this->selectedFloor);
        }

        $this->roomData = $query->get()
            ->groupBy(['hostel.name', 'floor_code'])
            ->toArray();
    }

    protected function getHostels()
    {
        return Hostel::where('campus_id', Auth::user()->campus_id)
            ->pluck('name', 'id')
            ->toArray();
    }

    protected function getFloors()
    {
        if (!$this->selectedHostel) return [];

        return Room::where('hostel_id', $this->selectedHostel)
            ->whereNotNull('floor_code')
            ->distinct()
            ->pluck('floor_code')
            ->sort()
            ->toArray();
    }
}

