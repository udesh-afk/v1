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
                Section::make('Branding')
                    ->schema([
                        Forms\Components\FileUpload::make('settings.branding.logo_path')
                            ->label('Logo')
                            ->image()
                            ->disk('s3')
                            ->directory('branding/logos')
                            ->maxSize(2048),
                    ]),
                Section::make('Contact & Address')
                    ->schema([
                        Grid::make(2)->schema([
                            Forms\Components\TextInput::make('settings.contact.name')->label('Contact Person'),
                            Forms\Components\TextInput::make('settings.contact.phone')->label('Mobile'),
                        ]),
                        Forms\Components\TextInput::make('settings.contact.email')->label('Email'),
                        Grid::make(2)->schema([
                            Forms\Components\TextInput::make('settings.address.street')->label('Street/Building'),
                            Forms\Components\TextInput::make('settings.address.city')->label('City'),
                        ]),
                        Grid::make(2)->schema([
                            Forms\Components\TextInput::make('settings.address.state')->label('State'),
                            Forms\Components\TextInput::make('settings.address.pincode')->numeric()->length(6)->label('Pincode'),
                        ]),
                        Forms\Components\TextInput::make('settings.address.country')->default('India')->label('Country'),
                    ]),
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
