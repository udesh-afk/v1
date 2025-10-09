<?php

namespace App\Filament\Resources;

use App\Domain\Checklists\Models\ChecklistInstance;
use App\Filament\Resources\ChecklistInstanceResource\Pages;
use App\Services\FeatureFlagsService;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Http;

class ChecklistInstanceResource extends Resource
{
    protected static ?string $model = ChecklistInstance::class;

    protected static ?string $navigationIcon = 'heroicon-o-clipboard-document-check';

    protected static ?string $navigationLabel = 'Checklists';

    protected static ?string $navigationGroup = 'Configuration';

    protected static ?int $navigationSort = 7;

    protected static ?string $modelLabel = 'Checklist';

    protected static ?string $pluralModelLabel = 'Checklists';

    public static function shouldRegisterNavigation(): bool
    {
        $user = auth()->user();

        if (! $user) {
            return false;
        }

        if (! $user->hasAnyRole(['Campus Manager', 'Super Admin', 'Rector'])) {
            return false;
        }

        $enabled = app(FeatureFlagsService::class)->enabled('checklists_module', $user->tenant_id);

        return $enabled;
    }

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('date')
                    ->disabled(),
                Forms\Components\TextInput::make('role')
                    ->disabled(),
                Forms\Components\TextInput::make('status')
                    ->disabled(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('date')
                    ->date()
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('role')
                    ->badge()
                    ->searchable(),
                Tables\Columns\TextColumn::make('assignee.name')
                    ->label('Assignee')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'Pending' => 'gray',
                        'Submitted' => 'info',
                        default => 'gray',
                    }),
                Tables\Columns\TextColumn::make('review_status')
                    ->label('Review Status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'Pending' => 'warning',
                        'SentBack' => 'danger',
                        'Approved' => 'success',
                        default => 'gray',
                    }),
                Tables\Columns\TextColumn::make('completed_tasks')
                    ->label('Progress')
                    ->formatStateUsing(fn (ChecklistInstance $record): string =>
                        "{$record->completed_tasks}/{$record->total_tasks}"
                    ),
                Tables\Columns\TextColumn::make('submitted_at')
                    ->dateTime()
                    ->sortable(),
                Tables\Columns\TextColumn::make('reviewed_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('role')
                    ->options([
                        'Warden' => 'Warden',
                        'HK Supervisor' => 'HK Supervisor',
                        'RM Supervisor' => 'RM Supervisor',
                    ]),
                Tables\Filters\SelectFilter::make('status')
                    ->options([
                        'Pending' => 'Pending',
                        'Submitted' => 'Submitted',
                    ]),
                Tables\Filters\SelectFilter::make('review_status')
                    ->options([
                        'Pending' => 'Pending',
                        'SentBack' => 'Sent Back',
                        'Approved' => 'Approved',
                    ]),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
                Tables\Actions\Action::make('approve')
                    ->label('Approve')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->visible(function (ChecklistInstance $record): bool {
                        if ($record->status !== 'Submitted') {
                            return false;
                        }

                        if (! in_array($record->review_status, ['Pending', 'SentBack'], true)) {
                            return false;
                        }

                        $user = auth()->user();

                        return $user && $user->can('approve', $record);
                    })
                    ->requiresConfirmation()
                    ->modalHeading('Approve Checklist')
                    ->modalDescription('Are you sure you want to approve this checklist?')
                    ->action(function (ChecklistInstance $record): void {
                        $response = Http::withToken(auth()->user()->createToken('filament')->plainTextToken)
                            ->post(url("/api/v1/checklists/{$record->id}/approve"));

                        if ($response->successful()) {
                            $record->refresh();
                            \Filament\Notifications\Notification::make()
                                ->success()
                                ->title('Checklist Approved')
                                ->send();
                        } else {
                            \Filament\Notifications\Notification::make()
                                ->danger()
                                ->title('Failed to approve')
                                ->body($response->json('message', 'An error occurred'))
                                ->send();
                        }
                    }),
                Tables\Actions\Action::make('send_back')
                    ->label('Send Back')
                    ->icon('heroicon-o-arrow-uturn-left')
                    ->color('warning')
                    ->visible(function (ChecklistInstance $record): bool {
                        if ($record->status !== 'Submitted') {
                            return false;
                        }

                        if (! in_array($record->review_status, ['Pending', 'SentBack'], true)) {
                            return false;
                        }

                        $user = auth()->user();

                        return $user && $user->can('sendBack', $record);
                    })
                    ->form([
                        Forms\Components\Textarea::make('note')
                            ->label('Reason (optional)')
                            ->maxLength(500)
                            ->rows(3),
                    ])
                    ->action(function (ChecklistInstance $record, array $data): void {
                        $response = Http::withToken(auth()->user()->createToken('filament')->plainTextToken)
                            ->post(url("/api/v1/checklists/{$record->id}/send-back"), [
                                'note' => $data['note'] ?? null,
                            ]);

                        if ($response->successful()) {
                            $record->refresh();
                            \Filament\Notifications\Notification::make()
                                ->success()
                                ->title('Checklist Sent Back')
                                ->send();
                        } else {
                            \Filament\Notifications\Notification::make()
                                ->danger()
                                ->title('Failed to send back')
                                ->body($response->json('message', 'An error occurred'))
                                ->send();
                        }
                    }),
            ])
            ->bulkActions([])
            ->defaultSort('submitted_at', 'desc')
            ->emptyStateHeading('No checklists found')
            ->emptyStateDescription('No checklists match your filters.')
            ->poll('30s');
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListChecklistInstances::route('/'),
            'view' => Pages\ViewChecklistInstance::route('/{record}'),
        ];
    }

    public static function getEloquentQuery(): Builder
    {
        $query = parent::getEloquentQuery()
            ->with(['assignee', 'manager', 'items']);

        $user = auth()->user();

        if ($user && ! $user->hasAnyRole(['Campus Manager', 'Rector', 'Super Admin'])) {
            $query->where('assignee_user_id', $user->id);
        }

        return $query;
    }
}
