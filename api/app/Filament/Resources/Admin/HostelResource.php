<?php

namespace App\Filament\Resources\Admin;

use App\Filament\Resources\Admin\HostelResource\Pages;
use App\Models\Hostel;
use Filament\Forms;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Section;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\BooleanColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class HostelResource extends Resource
{
    protected static ?string $model = Hostel::class;

    protected static ?string $navigationIcon = 'heroicon-o-home-modern';

    protected static ?string $navigationGroup = 'Cross-Tenant View';

    protected static ?int $navigationSort = 11;
    
    protected static ?string $navigationLabel = 'Hostels (Read-Only)';
    
    public static function canCreate(): bool
    {
        return false; // Hostels are managed by tenant's Campus Manager
    }
    
    public static function canEdit($record): bool
    {
        return false; // Read-only for Super Admin
    }
    
    public static function canDelete($record): bool
    {
        return false; // Read-only for Super Admin
    }

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Hostel Details')
                    ->schema([
                        Grid::make(2)
                            ->schema([
                                Forms\Components\TextInput::make('code')->required()->maxLength(16),
                                Forms\Components\TextInput::make('name')->required()->maxLength(120),
                            ]),
                        Forms\Components\Select::make('campus_id')
                            ->relationship('campus', 'name')
                            ->required()
                            ->label('Campus'),
                        Grid::make(2)
                            ->schema([
                                Forms\Components\TextInput::make('gender_mode')->label('Gender Mode')->required(),
                                Forms\Components\TimePicker::make('curfew_time')->label('Curfew Time')->required(),
                            ]),
                        Forms\Components\Toggle::make('overnight_enabled')->label('Overnight Enabled'),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('tenant.name')
                    ->label('Tenant')
                    ->searchable()
                    ->sortable()
                    ->weight('bold'),
                TextColumn::make('campus.name')
                    ->label('Campus')
                    ->sortable()
                    ->searchable(),
                TextColumn::make('code')
                    ->searchable()
                    ->sortable()
                    ->copyable(),
                TextColumn::make('name')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('gender_mode')
                    ->label('Gender')
                    ->badge()
                    ->sortable(),
                TextColumn::make('curfew_time')
                    ->label('Curfew')
                    ->time('H:i'),
                TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('tenant_id')
                    ->label('Tenant')
                    ->relationship('tenant', 'name'),
                Tables\Filters\SelectFilter::make('campus_id')
                    ->label('Campus')
                    ->relationship('campus', 'name'),
                Tables\Filters\SelectFilter::make('gender_mode')
                    ->label('Gender Mode')
                    ->options([
                        'Male' => 'Male',
                        'Female' => 'Female',
                        'Coed' => 'Coed',
                    ]),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
            ])
            ->bulkActions([])
            ->emptyStateHeading('No hostels found')
            ->emptyStateDescription('Hostels are created and managed by tenants via the Onboarding Wizard and Campus Manager panel.')
            ->defaultSort('created_at', 'desc');
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListHostels::route('/'),
            'view' => Pages\ViewHostel::route('/{record}'),
            // Removed: 'create' and 'edit' - hostels are managed by tenant's Campus Manager
        ];
    }
}
