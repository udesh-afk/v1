<?php

namespace App\Filament\Resources\Admin;

use App\Filament\Resources\Admin\StudentViewResource\Pages;
use App\Models\Central\StudentView;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Infolists;
use Filament\Infolists\Infolist;

class StudentViewResource extends Resource
{
    protected static ?string $model = StudentView::class;
    
    protected static ?string $navigationIcon = 'heroicon-o-academic-cap';
    
    protected static ?string $navigationLabel = 'Students';
    
    protected static ?string $pluralLabel = 'All Students';
    
    protected static ?string $navigationGroup = 'Cross-Tenant View';
    
    protected static ?int $navigationSort = 12;
    
    protected static ?string $slug = 'students';
    
    public static function canAccess(): bool
    {
        // Re-enabled: Shows aggregated view of students across all tenant databases
        // Uses StudentView model which queries central database view
        return auth()->check() && auth()->user()->kind === 'SuperAdmin';
    }
    
    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                // Note: Students table doesn't have tenant_id in the aggregated view
                // Tenant info would need to be joined through hostel->campus
                Tables\Columns\TextColumn::make('map_student_id')
                    ->label('Student ID')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('roll_no')
                    ->label('Roll No.')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('user.name')
                    ->label('Name')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('user.email')
                    ->label('Email')
                    ->searchable(),
                Tables\Columns\TextColumn::make('hostel.name')
                    ->label('Hostel')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('program')
                    ->label('Program')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('year_of_study')
                    ->label('Year')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                // Removed tenant filter since students table doesn't have tenant_id
                Tables\Filters\SelectFilter::make('hostel_id')
                    ->label('Hostel')
                    ->relationship('hostel', 'name')
                    ->searchable(),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
            ])
            ->defaultSort('created_at', 'desc');
    }
    
    public static function infolist(Infolist $infolist): Infolist
    {
        return $infolist
            ->schema([
                Infolists\Components\Section::make('Student Information')
                    ->schema([
                        // Removed tenant field - students table doesn't have tenant_id
                        Infolists\Components\TextEntry::make('map_student_id')
                            ->label('Student ID'),
                        Infolists\Components\TextEntry::make('roll_no')
                            ->label('Roll Number'),
                        Infolists\Components\TextEntry::make('user.name')
                            ->label('Name'),
                        Infolists\Components\TextEntry::make('user.email')
                            ->label('Email'),
                        Infolists\Components\TextEntry::make('user.phone')
                            ->label('Phone'),
                        Infolists\Components\TextEntry::make('hostel.name')
                            ->label('Hostel'),
                    ]),
                Infolists\Components\Section::make('Academic Information')
                    ->schema([
                        Infolists\Components\TextEntry::make('program')
                            ->label('Program'),
                        Infolists\Components\TextEntry::make('year_of_study')
                            ->label('Year of Study'),
                        Infolists\Components\TextEntry::make('admission_year')
                            ->label('Admission Year'),
                    ]),
            ]);
    }
    
    public static function getPages(): array
    {
        return [
            'index' => Pages\ListStudentViews::route('/'),
            'view' => Pages\ViewStudentView::route('/{record}'),
        ];
    }
    
    // Read-only - no create/edit/delete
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
}

