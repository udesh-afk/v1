<?php

namespace App\Filament\Resources\Admin;

use App\Filament\Resources\Admin\CampusResource\Pages;
use App\Filament\Resources\Admin\CampusResource\RelationManagers\HostelsRelationManager;
use App\Models\Campus;
use Filament\Forms;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\Section;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Auth;

class CampusResource extends Resource
{
    protected static ?string $model = Campus::class;

    protected static ?string $navigationIcon = 'heroicon-o-building-library';

    protected static ?string $navigationGroup = 'Cross-Tenant View';

    protected static ?int $navigationSort = 10;
    
    protected static ?string $navigationLabel = 'Campuses (Read-Only)';
    
    public static function canCreate(): bool
    {
        return false; // Campuses are managed by tenant's Campus Manager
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
                Section::make('Campus Details')
                    ->schema([
                        Forms\Components\Select::make('tenant_id')
                            ->relationship('tenant', 'name')
                            ->required()
                            ->searchable()
                            ->preload(),
                        Grid::make(2)
                            ->schema([
                                Forms\Components\TextInput::make('code')
                                    ->label('Code')
                                    ->required()
                                    ->maxLength(16),
                                Forms\Components\TextInput::make('name')
                                    ->label('Name')
                                    ->required()
                                    ->maxLength(120),
                            ]),
                        KeyValue::make('address')->label('Address')->columnSpanFull(),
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
                TextColumn::make('code')
                    ->label('Code')
                    ->searchable()
                    ->sortable()
                    ->copyable(),
                TextColumn::make('name')
                    ->label('Name')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('hostels_count')
                    ->counts('hostels')
                    ->label('Hostels')
                    ->sortable(),
                TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(),
            ])
            ->filters([
                SelectFilter::make('tenant_id')
                    ->label('Tenant')
                    ->relationship('tenant', 'name'),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
            ])
            ->bulkActions([])
            ->emptyStateHeading('No campuses found')
            ->emptyStateDescription('Campuses are created and managed by tenants via the Onboarding Wizard and Campus Manager panel.')
            ->defaultSort('created_at', 'desc');
    }

    public static function getRelations(): array
    {
        return [
            HostelsRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListCampuses::route('/'),
            'view' => Pages\ViewCampus::route('/{record}'),
            // Removed: 'create' and 'edit' - campuses are managed by tenant's Campus Manager
        ];
    }
}
