<?php

namespace App\Filament\CampusManager\Resources;

use App\Filament\CampusManager\Resources\IncidentResource\Pages;
use App\Models\Incident;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class IncidentResource extends Resource
{
    protected static ?string $model = Incident::class;

    protected static ?string $navigationIcon = 'heroicon-o-exclamation-triangle';

    protected static ?string $navigationLabel = 'Incidents';

    protected static ?string $navigationGroup = 'Operations';

    protected static ?int $navigationSort = 6;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Incident Details')
                    ->schema([
                        Forms\Components\Select::make('hostel_id')
                            ->relationship('hostel', 'name')
                            ->required()
                            ->searchable(),
                        
                        Forms\Components\Select::make('type')
                            ->options([
                                'LateReturn' => 'Late Return',
                                'MissedAttendance' => 'Missed Attendance',
                                'EmergencyExit' => 'Emergency Exit',
                                'Security' => 'Security',
                            ])
                            ->required(),
                        
                        Forms\Components\Select::make('student_id')
                            ->relationship('student.user', 'name')
                            ->searchable()
                            ->nullable(),
                        
                        Forms\Components\Textarea::make('note')
                            ->required()
                            ->maxLength(1000)
                            ->rows(3),
                        
                        Forms\Components\KeyValue::make('metadata')
                            ->label('Additional Information')
                            ->nullable(),
                    ]),
                
                Forms\Components\Section::make('Closure')
                    ->schema([
                        Forms\Components\Textarea::make('closure_note')
                            ->maxLength(1000)
                            ->rows(3)
                            ->disabled(fn ($record) => !$record || $record->status === 'Closed'),
                    ])
                    ->hidden(fn ($record) => !$record || $record->status !== 'Open'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('id')
                    ->label('ID')
                    ->sortable(),
                
                Tables\Columns\BadgeColumn::make('type')
                    ->colors([
                        'warning' => 'LateReturn',
                        'danger' => 'MissedAttendance',
                        'danger' => 'EmergencyExit',
                        'danger' => 'Security',
                    ]),
                
                Tables\Columns\BadgeColumn::make('status')
                    ->colors([
                        'danger' => 'Open',
                        'success' => 'Closed',
                    ]),
                
                Tables\Columns\TextColumn::make('hostel.name')
                    ->sortable()
                    ->searchable(),
                
                Tables\Columns\TextColumn::make('student.user.name')
                    ->label('Student')
                    ->sortable()
                    ->searchable()
                    ->default('N/A'),
                
                Tables\Columns\TextColumn::make('note')
                    ->limit(50)
                    ->searchable(),
                
                Tables\Columns\TextColumn::make('opener.name')
                    ->label('Opened By')
                    ->sortable(),
                
                Tables\Columns\TextColumn::make('opened_at')
                    ->dateTime()
                    ->sortable(),
                
                Tables\Columns\TextColumn::make('closed_at')
                    ->dateTime()
                    ->sortable()
                    ->default('—'),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('hostel')
                    ->relationship('hostel', 'name'),
                
                Tables\Filters\SelectFilter::make('type')
                    ->options([
                        'LateReturn' => 'Late Return',
                        'MissedAttendance' => 'Missed Attendance',
                        'EmergencyExit' => 'Emergency Exit',
                        'Security' => 'Security',
                    ]),
                
                Tables\Filters\SelectFilter::make('status')
                    ->options([
                        'Open' => 'Open',
                        'Closed' => 'Closed',
                    ]),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
                Tables\Actions\EditAction::make(),
                Tables\Actions\Action::make('close')
                    ->label('Close Incident')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->form([
                        Forms\Components\Textarea::make('closure_note')
                            ->required()
                            ->maxLength(1000)
                            ->label('Closure Note'),
                    ])
                    ->action(function (Incident $record, array $data) {
                        $record->close(auth()->id(), $data['closure_note']);
                    })
                    ->hidden(fn (Incident $record) => $record->status === 'Closed')
                    ->requiresConfirmation(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('opened_at', 'desc');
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
            'index' => Pages\ListIncidents::route('/'),
            'create' => Pages\CreateIncident::route('/create'),
            'view' => Pages\ViewIncident::route('/{record}'),
            'edit' => Pages\EditIncident::route('/{record}/edit'),
        ];
    }
}

