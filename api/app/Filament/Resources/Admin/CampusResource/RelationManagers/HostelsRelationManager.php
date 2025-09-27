<?php

namespace App\Filament\Resources\Admin\CampusResource\RelationManagers;

use Filament\Forms;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\TimePicker;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Columns\BooleanColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

class HostelsRelationManager extends RelationManager
{
    protected static string $relationship = 'hostels';

    public function form(Form $form): Form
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
                                    ->maxLength(16),
                                TextInput::make('name')
                                    ->label('Name')
                                    ->required()
                                    ->maxLength(120),
                            ]),
                        Select::make('gender_mode')
                            ->label('Gender Mode')
                            ->options([
                                'Male' => 'Male',
                                'Female' => 'Female',
                                'Coed' => 'Coed',
                            ])
                            ->required(),
                        Grid::make(2)
                            ->schema([
                                TimePicker::make('curfew_time')->label('Curfew Time')->required(),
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

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('name')
            ->columns([
                TextColumn::make('code')->label('Code')->searchable()->sortable(),
                TextColumn::make('name')->label('Name')->searchable()->sortable(),
                TextColumn::make('gender_mode')->label('Gender Mode'),
                BooleanColumn::make('overnight_enabled')->label('Overnight'),
                TextColumn::make('curfew_time')->label('Curfew')->time('H:i'),
            ])
            ->headerActions([
                Tables\Actions\CreateAction::make(),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->modifyQueryUsing(fn (Builder $query) => $query
                ->where('tenant_id', $this->getOwnerRecord()->tenant_id)
                ->when(Auth::user()?->tenant_id, fn (Builder $scoped) => $scoped->where('tenant_id', Auth::user()->tenant_id))
            );
    }
}
