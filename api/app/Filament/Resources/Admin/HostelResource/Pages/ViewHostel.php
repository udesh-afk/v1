<?php

namespace App\Filament\Resources\Admin\HostelResource\Pages;

use App\Filament\Resources\Admin\HostelResource;
use Filament\Resources\Pages\ViewRecord;

class ViewHostel extends ViewRecord
{
    protected static string $resource = HostelResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // No actions - read-only view
        ];
    }
}

