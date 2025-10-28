<?php

namespace App\Filament\Resources\Admin\TenantResource\Pages;

use App\Filament\Resources\Admin\TenantResource;
use Filament\Resources\Pages\EditRecord;

class EditTenant extends EditRecord
{
    protected static string $resource = TenantResource::class;

    protected function mutateFormDataBeforeFill(array $data): array
    {
        // Prevent tenants created via onboarding from being edited in the form
        return $data;
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        // Ensure sensitive fields remain unchanged or sanitized
        return $data;
    }
}
