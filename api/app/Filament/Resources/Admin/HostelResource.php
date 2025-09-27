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

    protected static ?string $navigationGroup = 'Tenant Management';

    protected static ?int $navigationSort = 3;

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
                TextColumn::make('code')->searchable()->sortable(),
                TextColumn::make('name')->searchable()->sortable(),
                TextColumn::make('campus.name')->label('Campus')->sortable()->searchable(),
                TextColumn::make('gender_mode')->label('Gender')->sortable(),
                BooleanColumn::make('overnight_enabled')->label('Overnight'),
                TextColumn::make('curfew_time')->label('Curfew')->time('H:i'),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('campus')->relationship('campus', 'name'),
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
