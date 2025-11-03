<?php

namespace App\Filament\Resources\Admin;

use App\Filament\Resources\Admin\CampusViewResource\Pages;
use App\Models\Central\CampusView;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Infolists;
use Filament\Infolists\Infolist;
use Illuminate\Database\Eloquent\Builder;

class CampusViewResource extends Resource
{
    protected static ?string $model = CampusView::class;
    
    protected static ?string $navigationIcon = 'heroicon-o-building-library';
    
    protected static ?string $navigationLabel = 'Campuses';
    
    protected static ?string $pluralLabel = 'All Campuses';
    
    protected static ?string $navigationGroup = 'Cross-Tenant View';
    
    protected static ?int $navigationSort = 10;
    
    protected static ?string $slug = 'campuses';
    
    public static function canAccess(): bool
    {
        // Re-enabled: Shows aggregated view of campuses across all tenant databases
        // Uses CampusView model which queries central database view
        return auth()->check() && auth()->user()->kind === 'SuperAdmin';
    }
    
    /**
     * Optimize query with eager loading and counts to prevent N+1 queries
     * This fixes the 18.8s performance issue
     */
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->with(['tenant']) // Eager load tenant to avoid N+1 queries
            ->withCount('hostels'); // Use withCount instead of ->counts() to avoid N+1
    }
    
    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('tenant.name')
                    ->label('Tenant')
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
                Tables\Columns\TextColumn::make('hostels_count')
                    ->label('Hostels')
                    ->count()
                    ->sortable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime('d M Y')
                    ->sortable(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('tenant_id')
                    ->label('Tenant')
                    ->relationship('tenant', 'name'),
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
                Infolists\Components\Section::make('Campus Information')
                    ->schema([
                        Infolists\Components\TextEntry::make('tenant.name')
                            ->label('Tenant'),
                        Infolists\Components\TextEntry::make('code')
                            ->label('Code'),
                        Infolists\Components\TextEntry::make('name')
                            ->label('Name'),
                        Infolists\Components\KeyValueEntry::make('address')
                            ->label('Address'),
                        Infolists\Components\TextEntry::make('created_at')
                            ->label('Created')
                            ->dateTime(),
                    ]),
            ]);
    }
    
    public static function getPages(): array
    {
        return [
            'index' => Pages\ListCampusViews::route('/'),
            'view' => Pages\ViewCampusView::route('/{record}'),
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

