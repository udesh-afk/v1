<?php

namespace App\Filament\Resources\Admin;

use App\Enums\TenantStatus;
use App\Filament\Resources\Admin\TenantResource\Pages;
use App\Filament\Resources\Admin\TenantResource\RelationManagers\CampusesRelationManager;
use App\Models\Tenant;
use Filament\Forms;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class TenantResource extends Resource
{
    protected static ?string $model = Tenant::class;

    protected static ?string $navigationIcon = 'heroicon-o-building-office';

    protected static ?string $navigationGroup = 'Tenant Management';

    protected static ?int $navigationSort = 1;

    protected static ?string $slug = 'tenants';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Tenant Details')
                    ->schema([
                        Grid::make(2)
                            ->schema([
                                Forms\Components\TextInput::make('code')
                                    ->label('Code')
                                    ->required()
                                    ->maxLength(16),
                                Forms\Components\TextInput::make('name')
                                    ->label('Name')
                                    ->required()
                                    ->maxLength(120),
                            ]),
                    ]),
                Section::make('Add-ons')
                    ->schema([
                        Forms\Components\Toggle::make('addon_security')->label('Security Module'),
                        Forms\Components\Toggle::make('addon_sports')->label('Sports Module'),
                        Forms\Components\Toggle::make('addon_laundry')->label('Laundry Module'),
                    ])
                    ->columns(3),
                Section::make('Branding')
                    ->schema([
                        Forms\Components\FileUpload::make('settings.branding.logo_path')
                            ->label('Logo')
                            ->image()
                            ->disk('s3')
                            ->directory('branding/logos')
                            ->maxSize(2048),
                    ]),
                Section::make('Contact & Address')
                    ->schema([
                        Grid::make(2)->schema([
                            Forms\Components\TextInput::make('settings.contact.name')->label('Contact Person'),
                            Forms\Components\TextInput::make('settings.contact.phone')->label('Mobile'),
                        ]),
                        Forms\Components\TextInput::make('settings.contact.email')->label('Email'),
                        Grid::make(2)->schema([
                            Forms\Components\TextInput::make('settings.address.street')->label('Street/Building'),
                            Forms\Components\TextInput::make('settings.address.city')->label('City'),
                        ]),
                        Grid::make(2)->schema([
                            Forms\Components\TextInput::make('settings.address.state')->label('State'),
                            Forms\Components\TextInput::make('settings.address.pincode')->numeric()->length(6)->label('Pincode'),
                        ]),
                        Forms\Components\TextInput::make('settings.address.country')->default('India')->label('Country'),
                    ]),
                Section::make('Subscription Details')
                    ->description('Track subscription and payment details (offline sales model)')
                    ->schema([
                        Grid::make(2)->schema([
                            Forms\Components\Select::make('subscription_plan')
                                ->label('Subscription Plan')
                                ->options([
                                    'Basic' => 'Basic',
                                    'Premium' => 'Premium',
                                    'Enterprise' => 'Enterprise',
                                ])
                                ->nullable(),
                            Forms\Components\TextInput::make('subscription_amount')
                                ->label('Subscription Amount')
                                ->numeric()
                                ->prefix('₹')
                                ->nullable(),
                        ]),
                        Grid::make(2)->schema([
                            Forms\Components\DatePicker::make('subscription_starts_at')
                                ->label('Subscription Start Date')
                                ->nullable(),
                            Forms\Components\DatePicker::make('subscription_ends_at')
                                ->label('Subscription End Date')
                                ->nullable()
                                ->after('subscription_starts_at'),
                        ]),
                        Grid::make(2)->schema([
                            Forms\Components\Select::make('payment_mode')
                                ->label('Payment Mode')
                                ->options([
                                    'offline' => 'Offline (Bank Transfer/Cheque)',
                                ])
                                ->default('offline'),
                            Forms\Components\Select::make('status')
                                ->label('Tenant Status')
                                ->options([
                                    'provisioning' => 'Provisioning',
                                    'active' => 'Active',
                                    'suspended' => 'Suspended',
                                    'archived' => 'Archived',
                                ])
                                ->default('active')
                                ->required()
                                ->disabled() // Status changes via lifecycle actions only
                                ->helperText('Use lifecycle actions (Suspend/Archive/Reactivate) to change status'),
                        ]),
                        Forms\Components\Textarea::make('payment_notes')
                            ->label('Payment Details/Notes')
                            ->helperText('Transaction ID, cheque number, bank transfer details, etc.')
                            ->rows(3)
                            ->columnSpanFull(),
                    ]),
                Section::make('Settings')
                    ->schema([
                        Forms\Components\KeyValue::make('settings')->label('Feature Flags / Settings')->columnSpanFull(),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('code')
                    ->label('Code')
                    ->searchable()
                    ->sortable()
                    ->copyable(),
                TextColumn::make('name')
                    ->label('Name')
                    ->searchable()
                    ->sortable()
                    ->weight('bold')
                    ->description(fn (Tenant $record): string => $record->code),
                TextColumn::make('status')
                    ->label('Status')
                    ->badge()
                    ->color(fn (Tenant $record): string => $record->status->color())
                    ->formatStateUsing(fn (TenantStatus $state): string => $state->label())
                    ->sortable(),
                TextColumn::make('subscription_ends_at')
                    ->label('Subscription Expires')
                    ->date('d M Y')
                    ->sortable()
                    ->color(fn (Tenant $record): string => 
                        $record->isSubscriptionExpired() ? 'danger' : 'success'
                    ),
                TextColumn::make('primary_domain')
                    ->label('Domain')
                    ->searchable(),
                TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->label('Status')
                    ->options([
                        'active' => 'Active',
                        'provisioning' => 'Provisioning',
                        'suspended' => 'Suspended',
                        'archived' => 'Archived',
                    ])
                    ->query(function (Builder $query, array $data): Builder {
                        if (!isset($data['value'])) {
                            return $query;
                        }
                        return $query->where('status', $data['value']);
                    }),
                Tables\Filters\TernaryFilter::make('addon_security')
                    ->label('Security Add-on')
                    ->query(function (Builder $query, array $data): Builder {
                        if ($data['value'] === true) {
                            return $query->where('addon_security', true);
                        } elseif ($data['value'] === false) {
                            return $query->where('addon_security', false);
                        }
                        return $query;
                    }),
                Tables\Filters\TernaryFilter::make('addon_sports')
                    ->label('Sports Add-on')
                    ->query(function (Builder $query, array $data): Builder {
                        if ($data['value'] === true) {
                            return $query->where('addon_sports', true);
                        } elseif ($data['value'] === false) {
                            return $query->where('addon_sports', false);
                        }
                        return $query;
                    }),
                Tables\Filters\TernaryFilter::make('addon_laundry')
                    ->label('Laundry Add-on')
                    ->query(function (Builder $query, array $data): Builder {
                        if ($data['value'] === true) {
                            return $query->where('addon_laundry', true);
                        } elseif ($data['value'] === false) {
                            return $query->where('addon_laundry', false);
                        }
                        return $query;
                    }),
            ])
            ->actions([
                // Primary actions as individual buttons
                Tables\Actions\ViewAction::make()
                    ->icon('heroicon-o-eye')
                    ->tooltip('View tenant details'),
                Tables\Actions\EditAction::make()
                    ->icon('heroicon-o-pencil')
                    ->tooltip('Edit tenant'),
                
                // Secondary actions in dropdown
                Tables\Actions\ActionGroup::make([
                    Tables\Actions\Action::make('suspend')
                        ->label('Suspend')
                        ->icon('heroicon-o-pause-circle')
                        ->color('warning')
                        ->visible(fn (Tenant $record): bool => 
                            $record->status === TenantStatus::ACTIVE
                        )
                        ->requiresConfirmation()
                        ->modalHeading('Suspend Tenant')
                        ->modalDescription('This will block all logins for this tenant. Data will be preserved.')
                        ->form([
                            Textarea::make('reason')
                                ->label('Reason for suspension')
                                ->required()
                                ->placeholder('e.g., Non-payment, policy violation, security concern')
                                ->rows(3),
                        ])
                        ->action(function (Tenant $record, array $data): void {
                            $record->suspend($data['reason']);
                            
                            Notification::make()
                                ->title('Tenant suspended successfully')
                                ->body("Tenant '{$record->name}' has been suspended. All users are blocked from logging in.")
                                ->success()
                                ->send();
                        }),
                    
                    Tables\Actions\Action::make('reactivate')
                        ->label('Reactivate')
                        ->icon('heroicon-o-play-circle')
                        ->color('success')
                        ->visible(fn (Tenant $record): bool => 
                            in_array($record->status, [TenantStatus::SUSPENDED, TenantStatus::ARCHIVED])
                        )
                        ->requiresConfirmation()
                        ->modalHeading('Reactivate Tenant')
                        ->modalDescription('This will restore full access for this tenant.')
                        ->action(function (Tenant $record): void {
                            $record->reactivate();
                            
                            Notification::make()
                                ->title('Tenant reactivated successfully')
                                ->body("Tenant '{$record->name}' is now active. Users can login again.")
                                ->success()
                                ->send();
                        }),
                    
                    Tables\Actions\Action::make('archive')
                        ->label('Archive')
                        ->icon('heroicon-o-archive-box')
                        ->color('secondary')
                        ->visible(fn (Tenant $record): bool => 
                            $record->status === TenantStatus::ACTIVE
                        )
                        ->requiresConfirmation()
                        ->modalHeading('Archive Tenant')
                        ->modalDescription('This will mark the tenant as archived (long-term inactive). Can be reactivated later.')
                        ->action(function (Tenant $record): void {
                            $record->archive();
                            
                            Notification::make()
                                ->title('Tenant archived successfully')
                                ->body("Tenant '{$record->name}' has been archived.")
                                ->success()
                                ->send();
                        }),
                    
                    Tables\Actions\Action::make('impersonate')
                        ->label('Impersonate')
                        ->icon('heroicon-o-user-circle')
                        ->color('info')
                        ->visible(fn (Tenant $record): bool => 
                            $record->status === TenantStatus::ACTIVE
                        )
                        ->url(fn (Tenant $record): string => route('admin.impersonate', $record))
                        ->openUrlInNewTab(),
                ]),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make()
                        ->requiresConfirmation()
                        ->modalHeading('Delete tenants')
                        ->modalDescription('This will soft delete the selected tenants. They can be restored later.'),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
    }

    public static function getRelations(): array
    {
        return [
            CampusesRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTenants::route('/'),
            // 'create' => Pages\CreateTenant::route('/create'), // REMOVED: Use Onboarding Wizard instead
            'view' => Pages\ViewTenant::route('/{record}'),
            'edit' => Pages\EditTenant::route('/{record}/edit'),
        ];
    }
}
