<?php

namespace App\Filament\Resources\Admin\HostelResource\Pages;

use App\Filament\Resources\Admin\HostelResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListHostels extends ListRecords
{
    protected static string $resource = HostelResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // Read-only view - hostels are managed by tenant Campus Manager panel
        ];
    }
}
