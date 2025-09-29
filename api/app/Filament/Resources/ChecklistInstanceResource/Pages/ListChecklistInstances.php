<?php

namespace App\Filament\Resources\ChecklistInstanceResource\Pages;

use App\Filament\Resources\ChecklistInstanceResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListChecklistInstances extends ListRecords
{
    protected static string $resource = ChecklistInstanceResource::class;

    protected function getHeaderActions(): array
    {
        return [];
    }
}
