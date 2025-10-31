<?php

namespace App\Filament\CampusManager\Resources;

use App\Domain\Checklists\Models\ChecklistTemplate;
use App\Filament\CampusManager\Resources\ChecklistTemplateResource\Pages;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class ChecklistTemplateResource extends Resource
{
    protected static ?string $model = ChecklistTemplate::class;

    protected static ?string $navigationIcon = 'heroicon-o-clipboard-document-list';

    protected static ?string $navigationLabel = 'Checklist Templates';

    protected static ?string $navigationGroup = 'Configuration';

    protected static ?int $navigationSort = 10;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Template Details')
                    ->schema([
                        Forms\Components\TextInput::make('title')
                            ->required()
                            ->maxLength(255)
                            ->helperText('e.g., "Morning Shift - Warden", "Night Shift - Guard"'),
                        
                        Forms\Components\Select::make('role')
                            ->options([
                                'Warden' => 'Warden',
                                'Guard' => 'Guard',
                                'Housekeeping' => 'Housekeeping Staff',
                                'Maintenance' => 'Maintenance Staff',
                                'CampusManager' => 'Campus Manager',
                            ])
                            ->required()
                            ->helperText('Which role should this checklist be assigned to?'),
                    ]),
                
                Forms\Components\Section::make('Checklist Tasks')
                    ->schema([
                        Forms\Components\Repeater::make('tasks')
                            ->schema([
                                Forms\Components\TextInput::make('code')
                                    ->required()
                                    ->maxLength(50)
                                    ->helperText('Unique code, e.g., "CHECK_DOORS"'),
                                
                                Forms\Components\TextInput::make('title')
                                    ->required()
                                    ->maxLength(255)
                                    ->helperText('e.g., "Check all entry doors are locked"'),
                                
                                Forms\Components\Textarea::make('description')
                                    ->maxLength(500)
                                    ->rows(2)
                                    ->helperText('Detailed instructions'),
                            ])
                            ->defaultItems(3)
                            ->collapsible()
                            ->itemLabel(fn (array $state): ?string => $state['title'] ?? 'New Task')
                            ->addActionLabel('Add Task')
                            ->reorderable()
                            ->helperText('Define the checklist tasks for this template'),
                    ]),
                
                Forms\Components\Section::make('Settings')
                    ->schema([
                        Forms\Components\Toggle::make('active')
                            ->label('Active')
                            ->default(true)
                            ->helperText('Only active templates will be assigned automatically'),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('title')
                    ->searchable()
                    ->sortable(),
                
                Tables\Columns\BadgeColumn::make('role')
                    ->colors([
                        'primary' => 'Warden',
                        'success' => 'Guard',
                        'warning' => 'Housekeeping',
                        'danger' => 'Maintenance',
                        'info' => 'CampusManager',
                    ]),
                
                Tables\Columns\TextColumn::make('tasks_count')
                    ->label('Tasks')
                    ->getStateUsing(fn ($record) => count($record->tasks ?? []))
                    ->sortable(),
                
                Tables\Columns\IconColumn::make('active')
                    ->label('Active')
                    ->boolean()
                    ->sortable(),
                
                Tables\Columns\TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('role')
                    ->options([
                        'Warden' => 'Warden',
                        'Guard' => 'Guard',
                        'Housekeeping' => 'Housekeeping',
                        'Maintenance' => 'Maintenance',
                    ]),
                
                Tables\Filters\TernaryFilter::make('active')
                    ->label('Active Only'),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
                Tables\Actions\EditAction::make(),
                Tables\Actions\Action::make('duplicate')
                    ->icon('heroicon-o-document-duplicate')
                    ->color('secondary')
                    ->action(function (ChecklistTemplate $record) {
                        $newTemplate = $record->replicate();
                        $newTemplate->name = $record->name . ' (Copy)';
                        $newTemplate->save();
                    })
                    ->requiresConfirmation(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('name');
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListChecklistTemplates::route('/'),
            'create' => Pages\CreateChecklistTemplate::route('/create'),
            'view' => Pages\ViewChecklistTemplate::route('/{record}'),
            'edit' => Pages\EditChecklistTemplate::route('/{record}/edit'),
        ];
    }
}

