<?php

namespace App\Filament\CampusManager\Resources\HostelResource\Pages;

use App\Filament\CampusManager\Resources\HostelResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Facades\Auth;

class ListHostels extends ListRecords
{
    protected static string $resource = HostelResource::class;

    protected function getHeaderActions(): array
    {
        $tenant = Auth::user()?->tenant;
        $canCreate = !$tenant || $tenant->status !== \App\Enums\TenantStatus::ACTIVE;
        
        return [
            Actions\CreateAction::make()
                ->visible($canCreate)
                ->disabled(!$canCreate),
        ];
    }
}
