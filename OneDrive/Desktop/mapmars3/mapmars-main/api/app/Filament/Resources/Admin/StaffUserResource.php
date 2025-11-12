<?php

namespace App\Filament\Resources\Admin;

use App\Events\StaffAssignmentChanged;
use App\Events\UserRoleChanged;
use App\Filament\Resources\Admin\StaffUserResource\Pages;
use App\Models\Hostel;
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
    protected static ?string $model = User::class;

    protected static ?string $navigationIcon = 'heroicon-o-users';

    protected static ?string $navigationGroup = 'Staff Management';

    protected static ?string $navigationLabel = 'Staff Users';

    protected static ?int $navigationSort = 1;

    protected function afterCreate(): void
    {
        // Assign role after user is created
        if ($roleHint = $this->data['role_hint'] ?? null) {
            $this->record->assignRole($roleHint);
        }
    }

    protected function afterUpdate(): void
    {
        // Update role if changed
        if ($roleHint = $this->data['role_hint'] ?? null) {
            // Remove existing staff roles and assign new one
            $staffRoles = ['Campus Manager', 'Warden', 'HK Supervisor', 'RM Supervisor', 'Guard', 'Laundry Manager', 'Sports Manager'];
            foreach ($staffRoles as $role) {
                if ($this->record->hasRole($role) && $role !== $roleHint) {
                    $this->record->removeRole($role);
                }
            }
            $this->record->assignRole($roleHint);
        }
    }

    public static function getEloquentQuery(): Builder
    {
        $query = parent::getEloquentQuery();

        // Filter to only staff users (non-students)
        $query->where(function ($q) {
            $q->where('kind', '!=', 'student')
              ->orWhereNull('kind'); // Include users without kind set
        });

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
               config('features.super_admin_staff_mgmt', true);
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
                Forms\Components\Select::make('kind')
                    ->label('User Type')
                    ->options([
                        'SuperAdmin' => 'Super Admin',
                        'CampusManager' => 'Campus Manager',
                        'Warden' => 'Warden',
                        'HKSupervisor' => 'HK Supervisor',
                        'RMSupervisor' => 'RM Supervisor',
                        'Guard' => 'Guard',
                        'LaundryManager' => 'Laundry Manager',
                        'SportsManager' => 'Sports Manager',
                    ])
                    ->required()
                    ->default('CampusManager')
                    ->helperText('Select the type of staff user'),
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
                    ->searchable(),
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
                    ->relationship('tenant', 'name')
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
                    ->relationship('tenant', 'name')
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
                    ->action(function (User $record, array $data) {
                        $record->update(['password' => $data['password']]);
                        $record->tokens()->delete(); // Revoke all tokens
                    }),
                Tables\Actions\Action::make('revoke_tokens')
                    ->label('Revoke Tokens')
                    ->icon('heroicon-o-x-mark')
                    ->color('danger')
                    ->action(function (User $record) {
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