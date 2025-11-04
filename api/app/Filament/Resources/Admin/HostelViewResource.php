<?php

namespace App\Filament\Resources\Admin;

use App\Filament\Resources\Admin\HostelViewResource\Pages;
use App\Models\Central\HostelView;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Infolists;
use Filament\Infolists\Infolist;
use Illuminate\Database\Eloquent\Builder;

class HostelViewResource extends Resource
{
    protected static ?string $model = HostelView::class;
    
    protected static ?string $navigationIcon = 'heroicon-o-home-modern';
    
    protected static ?string $navigationLabel = 'Hostels';
    
    protected static ?string $pluralLabel = 'All Hostels';
    
    protected static ?string $navigationGroup = 'Cross-Tenant View';
    
    protected static ?int $navigationSort = 11;
    
    protected static ?string $slug = 'hostels';
    
    public static function canAccess(): bool
    {
        // Re-enabled: Shows aggregated view of hostels across all tenant databases
        // Uses HostelView model which queries central database view
        return auth()->check() && auth()->user()->kind === 'SuperAdmin';
    }
    
    /**
     * Optimize query with eager loading and counts to prevent N+1 queries
     * This fixes the 3.6s performance issue
     */
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->with(['tenant', 'campus']) // Eager load relationships to avoid N+1 queries
            ->withCount('students'); // Use withCount instead of ->counts() to avoid N+1
    }
    
    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('tenant.name')
                    ->label('Tenant')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('campus.name')
                    ->label('Campus')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('code')
                    ->label('Code')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('name')
                    ->label('Name')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('gender_mode')
                    ->label('Gender')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'male' => 'info',
                        'female' => 'success',
                        'coed' => 'warning',
                        default => 'gray',
                    }),
                Tables\Columns\IconColumn::make('overnight_enabled')
                    ->label('Overnight')
                    ->boolean(),
                Tables\Columns\TextColumn::make('students_count')
                    ->label('Students')
                    ->count()
                    ->sortable(),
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
                        'male' => 'Male',
                        'female' => 'Female',
                        'coed' => 'Co-ed',
                    ]),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
            ])
            ->defaultSort('tenant.name');
    }
    
    public static function infolist(Infolist $infolist): Infolist
    {
        return $infolist
            ->schema([
                Infolists\Components\Section::make('Hostel Information')
                    ->schema([
                        Infolists\Components\TextEntry::make('tenant.name')
                            ->label('Tenant'),
                        Infolists\Components\TextEntry::make('campus.name')
                            ->label('Campus'),
                        Infolists\Components\TextEntry::make('code')
                            ->label('Code'),
                        Infolists\Components\TextEntry::make('name')
                            ->label('Name'),
                        Infolists\Components\TextEntry::make('gender_mode')
                            ->label('Gender Mode')
                            ->badge(),
                        Infolists\Components\TextEntry::make('curfew_time')
                            ->label('Curfew Time')
                            ->time(),
                        Infolists\Components\IconEntry::make('overnight_enabled')
                            ->label('Overnight Enabled')
                            ->boolean(),
                        Infolists\Components\TextEntry::make('created_at')
                            ->label('Created')
                            ->dateTime(),
                    ]),
            ]);
    }
    
    public static function getPages(): array
    {
        return [
            'index' => Pages\ListHostelViews::route('/'),
            'view' => Pages\ViewHostelView::route('/{record}'),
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

