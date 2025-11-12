<?php

namespace App\Filament\Resources\Admin\StaffManagementResource\Pages;

use App\Filament\Resources\Admin\StaffManagementResource;
use App\Support\Roles;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class CreateStaffManagement extends CreateRecord
{
    protected static string $resource = StaffManagementResource::class;

    protected ?string $selectedRole = null;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $this->selectedRole = $data['primary_role'] ?? null;
        unset($data['primary_role']);

        // Set kind to staff
        $data['kind'] = 'staff';

        // Generate a random password (staff uses OTP login anyway)
        $data['password'] = Hash::make(Str::random(32));

        $data['is_map_staff'] = $this->selectedRole
            ? Roles::isMapStaffRole($this->selectedRole)
            : false;

        return $data;
    }

    protected function afterCreate(): void
    {
        if ($this->selectedRole) {
            $this->record->syncRoles([$this->selectedRole]);

            if (Roles::isMapStaffRole($this->selectedRole) && !$this->record->is_map_staff) {
                $this->record->update(['is_map_staff' => true]);
            }
        }
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}


