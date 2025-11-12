<?php

namespace App\Filament\Resources\Admin\StaffManagementResource\Pages;

use App\Filament\Resources\Admin\StaffManagementResource;
use App\Support\Roles;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditStaffManagement extends EditRecord
{
    protected static string $resource = StaffManagementResource::class;

    protected ?string $selectedRole = null;

    protected function getHeaderActions(): array
    {
        return [
            Actions\ViewAction::make(),
            Actions\DeleteAction::make()
                ->requiresConfirmation()
                ->modalHeading('Delete Staff Member')
                ->modalDescription('This will soft delete the staff member. Are you sure?'),
        ];
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        $this->selectedRole = $data['primary_role'] ?? null;
        unset($data['primary_role']);

        if ($this->selectedRole !== null) {
            $data['is_map_staff'] = Roles::isMapStaffRole($this->selectedRole);
        }

        return $data;
    }

    protected function afterSave(): void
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


