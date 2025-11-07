<?php

namespace App\Filament\Resources\Admin\HostelResource\Pages;

use App\Filament\Resources\Admin\HostelResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditHostel extends EditRecord
{
    protected static string $resource = HostelResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
