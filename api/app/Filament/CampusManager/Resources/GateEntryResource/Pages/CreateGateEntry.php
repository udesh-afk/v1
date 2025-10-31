<?php

namespace App\Filament\CampusManager\Resources\GateEntryResource\Pages;

use App\Filament\CampusManager\Resources\GateEntryResource;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Facades\Auth;

class CreateGateEntry extends CreateRecord
{
    protected static string $resource = GateEntryResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        // tenant_id is handled automatically in tenant database context
        $data['guard_id'] = Auth::id();
        $data['source'] = $data['source'] ?? 'web';

        return $data;
    }
}
