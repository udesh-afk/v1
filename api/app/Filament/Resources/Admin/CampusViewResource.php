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
        // DISABLED: Campuses table doesn't exist in central database
        // In database-per-tenant architecture, campuses are in each tenant's database
        return false;
        
        // TODO: Reimplement this to aggregate data across all tenant databases
        // return auth()->check() && auth()->user()->hasRole('Super Admin');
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
                    ->counts('hostels')
                    ->label('Hostels'),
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

