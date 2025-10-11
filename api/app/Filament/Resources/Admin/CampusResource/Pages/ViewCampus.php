<?php

namespace App\Filament\Resources\Admin\CampusResource\Pages;

use App\Filament\Resources\Admin\CampusResource;
use Filament\Resources\Pages\ViewRecord;

class ViewCampus extends ViewRecord
{
    protected static string $resource = CampusResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // No actions - read-only view
        ];
    }
}

