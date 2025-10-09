<?php

namespace App\Filament\Resources\Admin;

use App\Events\StaffAssignmentChanged;
use App\Events\UserRoleChanged;
use App\Filament\Resources\Admin\StaffUserResource\Pages;
use App\Models\Hostel;
use App\Models\StaffUser;
use App\Models\User;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class StaffUserResource extends Resource
{
    protected static ?string $model = StaffUser::class;

    protected static ?string $navigationIcon = 'heroicon-o-users';

    protected static ?string $navigationGroup = 'Staff Management';

    protected static ?string $navigationLabel = 'Staff Users';

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->where('kind', '!=', 'student')
            ->where('tenant_id', auth()->user()->tenant_id);
    }

    public static function canAccess(): bool
    {
        return auth()->user()->hasRole('Super Admin') && 
               config('features.super_admin_staff_mgmt', false);
    }

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('name')
                    ->required()
                    ->maxLength(255),
                Forms\Components\TextInput::make('email')
                    ->email()
                    ->required()
                    ->maxLength(255),
                Forms\Components\TextInput::make('phone')
                    ->tel()
                    ->maxLength(255),
                Forms\Components\TextInput::make('password')
                    ->password()
                    ->required(fn (string $context): bool => $context === 'create')
                    ->dehydrated(fn ($state) => filled($state))
                    ->dehydrateStateUsing(fn ($state) => Hash::make($state))
                    ->maxLength(255),
                Forms\Components\Select::make('role_hint')
                    ->label('Role')
                    ->options(function () {
                        return Role::whereIn('name', ['Guard', 'Warden', 'Supervisor', 'Admin'])
                            ->pluck('name', 'name');
                    })
                    ->required()
                    ->afterStateUpdated(function ($state, $set) {
                        if ($state) {
                            $set('role', $state);
                        }
                    }),
                Forms\Components\Select::make('hostels')
                    ->label('Assigned Hostels')
                    ->multiple()
                    ->options(function () {
                        return Hostel::where('tenant_id', auth()->user()->tenant_id)
                            ->pluck('name', 'id');
                    })
                    ->relationship('staffHostels', 'name')
                    ->preload(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('name')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('email')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('phone')
                    ->searchable(),
                Tables\Columns\TextColumn::make('role_hint')
                    ->label('Role')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'Admin' => 'success',
                        'Supervisor' => 'info',
                        'Warden' => 'warning',
                        'Guard' => 'gray',
                        default => 'gray',
                    }),
                Tables\Columns\TextColumn::make('staffHostels.name')
                    ->label('Assigned Hostels')
                    ->badge()
                    ->separator(', '),
                Tables\Columns\TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('role_hint')
                    ->label('Role')
                    ->options(function () {
                        return Role::whereIn('name', ['Guard', 'Warden', 'Supervisor', 'Admin'])
                            ->pluck('name', 'name');
                    }),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\Action::make('reset_password')
                    ->label('Reset Password')
                    ->icon('heroicon-o-key')
                    ->color('warning')
                    ->form([
                        Forms\Components\TextInput::make('password')
                            ->label('New Password')
                            ->password()
                            ->required()
                            ->dehydrateStateUsing(fn ($state) => Hash::make($state)),
                    ])
                    ->action(function (StaffUser $record, array $data) {
                        $record->update(['password' => $data['password']]);
                        $record->tokens()->delete(); // Revoke all tokens
                    }),
                Tables\Actions\Action::make('revoke_tokens')
                    ->label('Revoke Tokens')
                    ->icon('heroicon-o-x-mark')
                    ->color('danger')
                    ->action(function (StaffUser $record) {
                        $record->tokens()->delete();
                    }),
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
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListStaffUsers::route('/'),
            'create' => Pages\CreateStaffUser::route('/create'),
            'edit' => Pages\EditStaffUser::route('/{record}/edit'),
        ];
    }
}