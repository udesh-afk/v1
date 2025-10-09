<?php

namespace App\Filament\Resources\Admin;

use App\Filament\Resources\Admin\TenantResource\Pages;
use App\Filament\Resources\Admin\TenantResource\RelationManagers\CampusesRelationManager;
use App\Models\Tenant;
use Filament\Forms;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Section;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\BooleanColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class TenantResource extends Resource
{
    protected static ?string $model = Tenant::class;

    protected static ?string $navigationIcon = 'heroicon-o-building-office';

    protected static ?string $navigationGroup = 'Tenant Management';

    protected static ?int $navigationSort = 1;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Tenant Details')
                    ->schema([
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
                    ]),
                Section::make('Add-ons')
                    ->schema([
                        Forms\Components\Toggle::make('addon_security')->label('Security Module'),
                        Forms\Components\Toggle::make('addon_sports')->label('Sports Module'),
                        Forms\Components\Toggle::make('addon_laundry')->label('Laundry Module'),
                    ])
                    ->columns(3),
                Section::make('Settings')
                    ->schema([
                        Forms\Components\KeyValue::make('settings')->label('Feature Flags / Settings')->columnSpanFull(),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('code')->label('Code')->searchable()->sortable(),
                TextColumn::make('name')->label('Name')->searchable()->sortable(),
                BooleanColumn::make('addon_security')->label('Security'),
                BooleanColumn::make('addon_sports')->label('Sports'),
                BooleanColumn::make('addon_laundry')->label('Laundry'),
                TextColumn::make('created_at')->label('Created')->dateTime('d M Y H:i')->sortable(),
            ])
            ->filters([
                Tables\Filters\TernaryFilter::make('addon_security')->label('Security Add-on'),
            ])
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
            CampusesRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTenants::route('/'),
            'create' => Pages\CreateTenant::route('/create'),
            'edit' => Pages\EditTenant::route('/{record}/edit'),
        ];
    }
}
