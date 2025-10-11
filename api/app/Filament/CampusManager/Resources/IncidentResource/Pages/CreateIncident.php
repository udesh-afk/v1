<?php

namespace App\Filament\CampusManager\Resources\IncidentResource\Pages;

use App\Filament\CampusManager\Resources\IncidentResource;
use Filament\Resources\Pages\CreateRecord;

class CreateIncident extends CreateRecord
{
    protected static string $resource = IncidentResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $data['tenant_id'] = auth()->user()->tenant_id;
        $data['opened_by'] = auth()->id();
        $data['opened_at'] = now();
        $data['status'] = 'Open';

        return $data;
    }
}

