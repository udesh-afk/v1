<?php

namespace App\Filament\CampusManager\Resources\HostelResource\Pages;

use App\Filament\CampusManager\Resources\HostelResource;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Facades\Auth;

class CreateHostel extends CreateRecord
{
    protected static string $resource = HostelResource::class;

    public function mount(): void
    {
        $tenant = Auth::user()?->tenant;
        
        if ($tenant && $tenant->status === \App\Enums\TenantStatus::ACTIVE) {
            Notification::make()
                ->title('Cannot create new hostels')
                ->body('New hostels cannot be added after tenant activation. Structural changes are locked for data integrity.')
                ->danger()
                ->persistent()
                ->send();
            
            $this->redirect($this->getResource()::getUrl('index'));
        }
        
        parent::mount();
    }
}
