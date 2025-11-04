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

    protected static ?string $slug = 'staff-users';

    public static function getEloquentQuery(): Builder
    {
        $query = parent::getEloquentQuery()
            ->where('kind', '!=', 'student')
            ->with(['tenantRelation']); // Eager load tenant to avoid N+1 queries
        
        // If user has a tenant_id, scope to that tenant only
        // Super Admin (no tenant_id) sees all staff users
        if (auth()->user()->tenant_id) {
            $query->where('tenant_id', auth()->user()->tenant_id);
        }
        
        return $query;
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
                    ->label('Full Name')
                    ->required()
                    ->maxLength(255),
                Forms\Components\TextInput::make('phone')
                    ->label('Phone Number')
                    ->tel()
                    ->required()
                    ->unique(User::class, 'phone', ignoreRecord: true)
                    ->placeholder('+919900000999')
                    ->helperText('Primary login identifier for mobile app (OTP-based login)')
                    ->maxLength(255),
                Forms\Components\TextInput::make('email')
                    ->label('Email Address')
                    ->email()
                    ->nullable()
                    ->unique(User::class, 'email', ignoreRecord: true)
                    ->helperText('Optional - for notifications only. Staff login via phone + OTP on mobile app.')
                    ->maxLength(255),
                Forms\Components\TextInput::make('password')
                    ->label('Password (Optional)')
                    ->password()
                    ->nullable()
                    ->dehydrated(fn ($state) => filled($state))
                    ->dehydrateStateUsing(fn ($state) => Hash::make($state))
                    ->helperText('Optional - Staff authenticate via OTP. Only needed for testing.')
                    ->maxLength(255),
                Forms\Components\Select::make('role_hint')
                    ->label('Role')
                    ->options(function () {
                        return Role::whereIn('name', [
                            'Campus Manager',
                            'Warden',
                            'HK Supervisor',
                            'RM Supervisor',
                            'Guard',
                            'Laundry Manager',
                            'Sports Manager',
                        ])->pluck('name', 'name');
                    })
                    ->required()
                    ->searchable()
                    ->afterStateUpdated(function ($state, $set) {
                        if ($state) {
                            $set('role', $state);
                        }
                    }),
                Forms\Components\Select::make('hostels')
                    ->label('Assigned Hostels')
                    ->multiple()
                    ->options(function () {
                        $query = Hostel::query();
                        // Only scope to tenant if user has tenant_id
                        if (auth()->user()->tenant_id) {
                            $query->where('tenant_id', auth()->user()->tenant_id);
                        }
                        return $query->pluck('name', 'id');
                    })
                    ->relationship('staffHostels', 'name')
                    ->preload(),
                Forms\Components\Select::make('tenant_id')
                    ->label('Tenant')
                    ->relationship('tenantRelation', 'name')
                    ->required()
                    ->searchable()
                    ->preload()
                    ->helperText('Select the tenant this staff member belongs to')
                    ->visible(fn () => auth()->user()->hasRole('Super Admin')),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('id')
                    ->label('ID')
                    ->sortable(),
                Tables\Columns\TextColumn::make('name')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('email')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('phone')
                    ->searchable(),
                Tables\Columns\TextColumn::make('kind')
                    ->label('Type')
                    ->badge(),
                Tables\Columns\TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('tenant_id')
                    ->label('Tenant')
                    ->relationship('tenantRelation', 'name')
                    ->visible(fn () => auth()->user()->hasRole('Super Admin')), // Only for Super Admin
                Tables\Filters\SelectFilter::make('role_hint')
                    ->label('Role')
                    ->options(function () {
                        return Role::whereIn('name', [
                            'Campus Manager',
                            'Warden',
                            'HK Supervisor',
                            'RM Supervisor',
                            'Guard',
                            'Laundry Manager',
                            'Sports Manager',
                        ])->pluck('name', 'name');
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