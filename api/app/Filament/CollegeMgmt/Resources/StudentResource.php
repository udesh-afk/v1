<?php

namespace App\Filament\CollegeMgmt\Resources;

use App\Filament\CollegeMgmt\Resources\StudentResource\Pages;
use App\Models\Hostel;
use App\Models\Student;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class StudentResource extends Resource
{
    protected static ?string $model = Student::class;

    protected static ?string $navigationIcon = 'heroicon-o-academic-cap';

    protected static ?string $navigationGroup = 'Student Management';

    protected static ?string $navigationLabel = 'Students';

    protected static ?int $navigationSort = 1;

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('student_uid')
                    ->label('Student UID')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('user.name')
                    ->label('Name')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('user.phone')
                    ->label('Phone')
                    ->searchable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('roll_no')
                    ->label('Roll No.')
                    ->searchable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('program')
                    ->label('Program')
                    ->searchable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('year_of_study')
                    ->label('Year')
                    ->badge()
                    ->sortable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('hostel.name')
                    ->label('Hostel')
                    ->sortable()
                    ->searchable(),
                Tables\Columns\IconColumn::make('hostel_fee_paid')
                    ->label('Fee Paid')
                    ->boolean()
                    ->sortable(),
                Tables\Columns\TextColumn::make('updated_at')
                    ->label('Updated')
                    ->date('d M Y')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('hostel_id')
                    ->label('Hostel')
                    ->options(fn () => Hostel::query()->pluck('name', 'id')->all())
                    ->preload()
                    ->searchable(),
                Tables\Filters\SelectFilter::make('year_of_study')
                    ->label('Year of Study')
                    ->options([
                        1 => 'First Year',
                        2 => 'Second Year',
                        3 => 'Third Year',
                        4 => 'Fourth Year',
                        5 => 'Fifth Year',
                    ]),
                Tables\Filters\TernaryFilter::make('hostel_fee_paid')
                    ->label('Fee Status')
                    ->placeholder('All')
                    ->trueLabel('Paid only')
                    ->falseLabel('Pending only'),
            ])
            ->actions([])
            ->bulkActions([])
            ->defaultSort('student_uid');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListStudents::route('/'),
        ];
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->with(['user', 'hostel']);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canEdit($record): bool
    {
        return false;
    }

    public static function canDelete($record): bool
    {
        return false;
    }

    public static function getNavigationBadge(): ?string
    {
        return (string) static::getModel()::count();
    }
}

