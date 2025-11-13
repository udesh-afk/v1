<?php

namespace App\Filament\CampusManager\Resources;

use App\Filament\CampusManager\Resources\RoomResource\Pages;
use App\Models\Campus;
use App\Models\Hostel;
use App\Models\Room;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class RoomResource extends Resource
{
    protected static ?string $model = Room::class;

    protected static ?string $navigationIcon = 'heroicon-o-home-modern';

    protected static ?string $navigationGroup = 'Rooms & Allocation';

    protected static ?string $modelLabel = 'Room';

    protected static ?string $pluralModelLabel = 'Rooms';

    protected static ?int $navigationSort = 5;

    protected static ?string $tenantOwnershipRelationshipName = 'tenant';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Location')
                    ->columns(2)
                    ->schema([
                        Select::make('campus_id')
                            ->label('Campus')
                            ->options(fn () => static::campusOptions())
                            ->searchable()
                            ->preload()
                            ->required()
                            ->live(),
                        Select::make('hostel_id')
                            ->label('Hostel')
                            ->options(fn (callable $get) => static::hostelOptions($get('campus_id')))
                            ->searchable()
                            ->preload()
                            ->required()
                            ->live(),
                    ]),
                Section::make('Room Details')
                    ->columns(3)
                    ->schema([
                        TextInput::make('block_code')
                            ->maxLength(16)
                            ->disabled(fn ($record) => $record && $record->hostel && $record->hostel->tenant && $record->hostel->tenant->status === \App\Enums\TenantStatus::ACTIVE)
                            ->dehydrated(fn ($record) => !$record || !$record->hostel || !$record->hostel->tenant || $record->hostel->tenant->status !== \App\Enums\TenantStatus::ACTIVE)
                            ->helperText(fn ($record) => $record && $record->hostel && $record->hostel->tenant && $record->hostel->tenant->status === \App\Enums\TenantStatus::ACTIVE 
                                ? 'Structural fields cannot be changed after activation' 
                                : null),
                        TextInput::make('floor_code')
                            ->maxLength(16)
                            ->disabled(fn ($record) => $record && $record->hostel && $record->hostel->tenant && $record->hostel->tenant->status === \App\Enums\TenantStatus::ACTIVE)
                            ->dehydrated(fn ($record) => !$record || !$record->hostel || !$record->hostel->tenant || $record->hostel->tenant->status !== \App\Enums\TenantStatus::ACTIVE)
                            ->helperText(fn ($record) => $record && $record->hostel && $record->hostel->tenant && $record->hostel->tenant->status === \App\Enums\TenantStatus::ACTIVE 
                                ? 'Structural fields cannot be changed after activation' 
                                : null),
                        TextInput::make('number')
                            ->label('Room Number')
                            ->required()
                            ->maxLength(16)
                            ->disabled(fn ($record) => $record && $record->hostel && $record->hostel->tenant && $record->hostel->tenant->status === \App\Enums\TenantStatus::ACTIVE)
                            ->dehydrated(fn ($record) => !$record || !$record->hostel || !$record->hostel->tenant || $record->hostel->tenant->status !== \App\Enums\TenantStatus::ACTIVE)
                            ->rule(function (callable $get, ?Room $record) {
                                // In tenant database context, we don't need tenant_id filtering for uniqueness
                                return Rule::unique('rooms', 'number')
                                    ->ignore($record?->id)
                                    ->where('hostel_id', $get('hostel_id'));
                            }),
                        TextInput::make('capacity')
                            ->label('Bed Capacity')
                            ->numeric()
                            ->minValue(1)
                            ->maxValue(16)
                            ->default(4)
                            ->required()
                            ->disabled(fn ($record) => $record && $record->hostel && $record->hostel->tenant && $record->hostel->tenant->status === \App\Enums\TenantStatus::ACTIVE)
                            ->dehydrated(fn ($record) => !$record || !$record->hostel || !$record->hostel->tenant || $record->hostel->tenant->status !== \App\Enums\TenantStatus::ACTIVE)
                            ->helperText(fn ($record) => $record && $record->hostel && $record->hostel->tenant && $record->hostel->tenant->status === \App\Enums\TenantStatus::ACTIVE 
                                ? 'Capacity cannot be changed after activation' 
                                : null),
                        Toggle::make('is_active')
                            ->default(true)
                            ->inline(false)
                            ->columnSpan(1),
                    ]),
                Section::make('Room Layout & Type')
                    ->description('Choose a room type and layout template for better visualization.')
                    ->columns(2)
                    ->schema([
                        Select::make('room_type')
                            ->label('Room Category')
                            ->options([
                                'single' => 'Single Occupancy',
                                'double' => 'Double Occupancy',
                                'triple' => 'Triple Occupancy',
                                'suite' => 'Suite (4+ beds)',
                                'dormitory' => 'Dormitory',
                            ])
                            ->placeholder('Select room category')
                            ->helperText('Helps categorize rooms for allocation preferences'),
                        Select::make('layout_template')
                            ->label('Layout Template')
                            ->options([
                                'standard_double' => 'Standard Double (2 beds - A&B)',
                                'triple_room' => 'Triple Room (3 beds - A, B, C)',
                                'quadruple_suite' => 'Suite (4 beds - A, B, C, D)',
                                'dorm_style' => 'Dormitory (Side by side beds)',
                                'custom' => 'Custom Layout',
                            ])
                            ->default('standard_double')
                            ->live()
                            ->afterStateUpdated(function ($state, callable $set, callable $get) {
                                if ($state !== 'custom') {
                                    $template = static::getLayoutTemplate($state);
                                    $set('capacity', $template['capacity']);
                                    $set('beds', $template['beds']);
                                }
                            })
                            ->helperText('Automatically configures beds based on selected layout'),
                    ]),
                Section::make('Beds')
                    ->description('Maintain bed inventory for allocations.')
                    ->schema([
                        Repeater::make('beds')
                            ->relationship()
                            ->minItems(1)
                            ->columns(3)
                            ->schema([
                                TextInput::make('code')
                                    ->label('Code')
                                    ->required()
                                    ->maxLength(16),
                                Select::make('status')
                                    ->label('Status')
                                    ->options([
                                        'available' => 'Available',
                                        'occupied' => 'Occupied',
                                        'blocked' => 'Blocked',
                                        'maintenance' => 'Maintenance',
                                    ])
                                    ->default('available')
                                    ->required()
                                    ->columnSpan(2),
                            ])
                            ->helperText('Set blocked or occupied to reflect maintenance or allocations.')
                            ->collapsible(),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('campus.name')
                    ->label('Campus')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('hostel.name')
                    ->label('Hostel')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('number')
                    ->label('Room')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('block_code')
                    ->label('Block')
                    ->toggleable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('floor_code')
                    ->label('Floor')
                    ->toggleable()
                    ->searchable(),
                Tables\Columns\TextColumn::make('capacity')
                    ->label('Capacity')
                    ->sortable(),
                Tables\Columns\TextColumn::make('beds_count')
                    ->label('Beds')
                    ->counts('beds')
                    ->badge(),
                Tables\Columns\IconColumn::make('is_active')
                    ->label('Active')
                    ->boolean(),
                Tables\Columns\TextColumn::make('updated_at')
                    ->dateTime()
                    ->since()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('campus_id')
                    ->label('Campus')
                    ->options(fn () => static::campusOptions())
                    ->searchable(),
                SelectFilter::make('hostel_id')
                    ->label('Hostel')
                    ->options(fn () => static::hostelOptions())
                    ->searchable(),
                TernaryFilter::make('is_active')
                    ->label('Active'),
            ])
            ->defaultSort('number')
            ->actions([
                Tables\Actions\EditAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            // relation managers (e.g., allocations history) can be added later
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListRooms::route('/'),
            'create' => Pages\CreateRoom::route('/create'),
            'edit' => Pages\EditRoom::route('/{record}/edit'),
        ];
    }

    public static function getEloquentQuery(): Builder
    {
        // In tenant database context, we don't need tenant_id filtering
        return parent::getEloquentQuery()
            ->withCount('beds');
    }

    public static function getNavigationBadge(): ?string
    {
        return (string) static::getEloquentQuery()->count();
    }

    protected static function campusOptions(): array
    {
        // In tenant database context, we don't need tenant_id filtering
        return Campus::query()
            ->orderBy('name')
            ->pluck('name', 'id')
            ->toArray();
    }

    protected static function hostelOptions(?int $campusId = null): array
    {
        // In tenant database context, we don't need tenant_id filtering
        return Hostel::query()
            ->when($campusId, fn (Builder $query) => $query->where('campus_id', $campusId))
            ->orderBy('name')
            ->pluck('name', 'id')
            ->toArray();
    }

    protected static function getLayoutTemplate(string $template): array
    {
        return match ($template) {
            'standard_double' => [
                'capacity' => 2,
                'beds' => [
                    ['code' => 'A', 'status' => 'available'],
                    ['code' => 'B', 'status' => 'available'],
                ],
            ],
            'triple_room' => [
                'capacity' => 3,
                'beds' => [
                    ['code' => 'A', 'status' => 'available'],
                    ['code' => 'B', 'status' => 'available'],
                    ['code' => 'C', 'status' => 'available'],
                ],
            ],
            'quadruple_suite' => [
                'capacity' => 4,
                'beds' => [
                    ['code' => 'A', 'status' => 'available'],
                    ['code' => 'B', 'status' => 'available'],
                    ['code' => 'C', 'status' => 'available'],
                    ['code' => 'D', 'status' => 'available'],
                ],
            ],
            'dorm_style' => [
                'capacity' => 8,
                'beds' => [
                    ['code' => 'A1', 'status' => 'available'],
                    ['code' => 'A2', 'status' => 'available'],
                    ['code' => 'B1', 'status' => 'available'],
                    ['code' => 'B2', 'status' => 'available'],
                    ['code' => 'C1', 'status' => 'available'],
                    ['code' => 'C2', 'status' => 'available'],
                    ['code' => 'D1', 'status' => 'available'],
                    ['code' => 'D2', 'status' => 'available'],
                ],
            ],
            default => [
                'capacity' => 1,
                'beds' => [
                    ['code' => 'A', 'status' => 'available'],
                ],
            ],
        };
    }
}
