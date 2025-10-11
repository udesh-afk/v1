<?php

namespace App\Filament\Resources\Admin\CampusResource\Pages;

use App\Filament\Resources\Admin\CampusResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListCampuses extends ListRecords
{
    protected static string $resource = CampusResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // Read-only view - campuses are managed by tenant Campus Manager panel
        ];
    }
}
