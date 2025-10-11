<?php

namespace App\Filament\Resources\Admin\StaffManagementResource\Pages;

use App\Filament\Resources\Admin\StaffManagementResource;
use Filament\Resources\Pages\CreateRecord;

class CreateStaffManagement extends CreateRecord
{
    protected static string $resource = StaffManagementResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        // Set kind to staff
        $data['kind'] = 'staff';
        
        // Generate a random password (staff uses OTP login anyway)
        $data['password'] = bcrypt(\Illuminate\Support\Str::random(32));
        
        return $data;
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}


