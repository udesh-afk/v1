<?php

namespace App\Filament\CampusManager\Resources\ImportJobResource\Pages;

use App\Filament\CampusManager\Resources\ImportJobResource;
use App\Support\Feature;
use App\Services\Imports\RoomAllotmentImportService;
use App\Services\Imports\StudentImportService;
use Filament\Actions;
use Filament\Infolists;
use Filament\Infolists\Components\Grid;
use Filament\Infolists\Components\Section;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ViewRecord;

class ViewImportJob extends ViewRecord
{
    protected static string $resource = ImportJobResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('commit')
                ->label('Commit Import')
                ->icon('heroicon-o-paper-airplane')
                ->color('primary')
                ->requiresConfirmation()
                ->visible(fn (): bool => $this->record->status === 'DryRunOK')
                ->action(fn () => $this->commitImport()),
            Actions\Action::make('download')
                ->label('Download CSV (Coming Soon)')
                ->disabled()
                ->visible(fn (): bool => Feature::isEnabled('imports')),
        ];
    }

    protected function getInfolists(): array
    {
        return [
            'infolist' => Infolists\Infolist::make()
                ->schema([
                    Grid::make(3)
                        ->schema([
                            Section::make('Summary')
                                ->columnSpan(3)
                                ->schema([
                                    TextEntry::make('kind')->badge()->label('Type')
                                        ->formatStateUsing(fn (string $state): string => match ($state) {
                                            'students' => 'Students',
                                            'room_allotments' => 'Room Allotments',
                                            default => ucfirst($state),
                                        }),
                                    TextEntry::make('status')->badge()->label('Status'),
                                    TextEntry::make('created_at')->dateTime('d M Y H:i'),
                                    TextEntry::make('meta.original_name')->label('Original filename')->default('-'),
                                ]),
                            Section::make('Counts')
                                ->schema([
                                    TextEntry::make('total_rows')->label('Total Rows'),
                                    TextEntry::make('error_rows')->label('Errors'),
                                    TextEntry::make('processed_rows')->label('Processed'),
                                    TextEntry::make('inserted_rows')->label('Inserted'),
                                    TextEntry::make('updated_rows')->label('Updated'),
                                ])->columns(3)->columnSpan(3),
                        ]),
                ]),
        ];
    }

    protected function commitImport(): void
    {
        $service = match ($this->record->kind) {
            'room_allotments' => app(RoomAllotmentImportService::class),
            default => app(StudentImportService::class),
        };

        $service->commit($this->record);
        $this->record->refresh();

        Notification::make()
            ->title('Import queued')
            ->success()
            ->body('Import job has been queued for processing.')
            ->send();
    }
}
