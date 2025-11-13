<?php

namespace App\Filament\CampusManager\Resources;

use App\Filament\CampusManager\Resources\HostelResource\Pages;
use App\Models\Hostel;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\TimePicker;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

class HostelResource extends Resource
{
    protected static ?string $model = Hostel::class;

    protected static ?string $navigationIcon = 'heroicon-o-building-storefront';

    protected static ?string $tenantOwnershipRelationshipName = 'tenant';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Hostel Details')
                    ->schema([
                        Grid::make(2)
                            ->schema([
                                TextInput::make('code')
                                    ->label('Code')
                                    ->required()
                                    ->maxLength(16)
                                    ->disabled(fn ($record) => $record && $record->tenant && $record->tenant->status === \App\Enums\TenantStatus::ACTIVE)
                                    ->dehydrated(fn ($record) => !$record || !$record->tenant || $record->tenant->status !== \App\Enums\TenantStatus::ACTIVE)
                                    ->helperText(fn ($record) => $record && $record->tenant && $record->tenant->status === \App\Enums\TenantStatus::ACTIVE 
                                        ? 'Code cannot be changed after tenant activation' 
                                        : null),
                                TextInput::make('name')
                                    ->label('Name')
                                    ->required()
                                    ->maxLength(120)
                                    ->disabled(fn ($record) => $record && $record->tenant && $record->tenant->status === \App\Enums\TenantStatus::ACTIVE)
                                    ->dehydrated(fn ($record) => !$record || !$record->tenant || $record->tenant->status !== \App\Enums\TenantStatus::ACTIVE)
                                    ->helperText(fn ($record) => $record && $record->tenant && $record->tenant->status === \App\Enums\TenantStatus::ACTIVE 
                                        ? 'Name cannot be changed after tenant activation' 
                                        : null),
                            ]),
                        Select::make('gender_mode')
                            ->label('Gender Mode')
                            ->options([
                                'Male' => 'Male',
                                'Female' => 'Female',
                                'Coed' => 'Coed',
                            ])
                            ->required()
                            ->disabled(fn ($record) => $record && $record->tenant && $record->tenant->status === \App\Enums\TenantStatus::ACTIVE)
                            ->dehydrated(fn ($record) => !$record || !$record->tenant || $record->tenant->status !== \App\Enums\TenantStatus::ACTIVE)
                            ->helperText(fn ($record) => $record && $record->tenant && $record->tenant->status === \App\Enums\TenantStatus::ACTIVE 
                                ? 'Gender mode cannot be changed after tenant activation' 
                                : null),
                        Grid::make(2)
                            ->schema([
                                TimePicker::make('curfew_time')
                                    ->label('Curfew Time')
                                    ->required()
                                    ->helperText('Campus Manager can adjust curfew time'),
                                Toggle::make('overnight_enabled')->label('Overnight Enabled'),
                            ]),
                        Grid::make(2)
                            ->schema([
                                TimePicker::make('visiting_start')->label('Visiting Start'),
                                TimePicker::make('visiting_end')->label('Visiting End'),
                            ]),
                        KeyValue::make('settings')->label('Settings')->columnSpanFull(),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            // In tenant database context, we don't need tenant_id filtering
            ->columns([
                TextColumn::make('code')->label('Code')->searchable()->sortable(),
                TextColumn::make('name')->label('Name')->searchable()->sortable(),
                TextColumn::make('campus.name')->label('Campus')->sortable(),
                TextColumn::make('gender_mode')->label('Gender Mode'),
                ToggleColumn::make('overnight_enabled')
                    ->label('Overnight Out-Pass')
                    ->disabled(fn () => ! Auth::user()?->tenant?->addon_security),
                TextColumn::make('curfew_time')->label('Curfew')->time('H:i'),
            ])
            ->filters([
                SelectFilter::make('campus_id')->relationship('campus', 'name'),
                SelectFilter::make('gender_mode')->options([
                    'Male' => 'Male',
                    'Female' => 'Female',
                    'Coed' => 'Coed',
                ]),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\BulkAction::make('enableOvernight')
                        ->label('Enable Overnight')
                        ->color('success')
                        ->requiresConfirmation()
                        ->action(fn (Builder $records) => $records->update(['overnight_enabled' => true]))
                        ->visible(fn () => Auth::user()?->tenant?->addon_security),
                    Tables\Actions\BulkAction::make('disableOvernight')
                        ->label('Disable Overnight')
                        ->color('danger')
                        ->requiresConfirmation()
                        ->action(fn (Builder $records) => $records->update(['overnight_enabled' => false]))
                        ->visible(fn () => Auth::user()?->tenant?->addon_security),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListHostels::route('/'),
            'create' => Pages\CreateHostel::route('/create'),
            'edit' => Pages\EditHostel::route('/{record}/edit'),
        ];
    }
}
