<?php

namespace App\Filament\Pages\Admin;


use App\Models\Campus;
use App\Models\Tenant;
use Filament\Forms;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class TenantOnboardingWizard extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-rocket-launch';
    protected static string $view = 'filament.pages.admin.tenant-onboarding-wizard';
    protected static ?string $navigationGroup = 'Tenant Management';
    protected static ?int $navigationSort = 1;
    protected static ?string $navigationLabel = 'New Tenant Onboarding';

    public ?Tenant $tenant = null;
    public array $data = [];

    public function mount(): void
    {
        $this->data = [
            'tenant_info' => [],
        ];
    }

    protected function getForms(): array
    {
        return [
            'wizardForm' => $this->makeWizardForm(),
        ];
    }

    protected function makeWizardForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Tenant Details')
                    ->schema([
                        TextInput::make('data.tenant_info.name')
                            ->label('Tenant Name')
                            ->required()
                            ->maxLength(120)
                            ->placeholder('St. Xavier\'s College')
                            ->live(onBlur: true)
                            ->afterStateUpdated(fn ($state, $set) => $set('data.tenant_info.campus_name', $state)),
                        TextInput::make('data.tenant_info.code')
                            ->label('Tenant Code')
                            ->required()
                            ->regex('/^MAP-[A-Z0-9-]{2,20}$/')
                            ->placeholder('MAP-STXAV')
                            ->helperText('Must begin with "MAP". Uppercase letters, numbers, and hyphens only.')
                            ->rule(fn () => Rule::unique('tenants', 'code')->ignore($this->tenant?->id)),
                    ]),
                Section::make('Campus Details')
                    ->schema([
                        TextInput::make('data.tenant_info.campus_name')
                            ->label('Campus Name')
                            ->required()
                            ->maxLength(255)
                            ->default(fn ($get) => $get('data.tenant_info.name'))
                            ->placeholder('St. Xavier\'s Campus'),
                        TextInput::make('data.tenant_info.address_line1')
                            ->label('Address Line 1')
                            ->maxLength(255),
                        TextInput::make('data.tenant_info.address_line2')
                            ->label('Address Line 2')
                            ->maxLength(255),
                        TextInput::make('data.tenant_info.city')
                            ->label('City')
                            ->maxLength(100),
                        TextInput::make('data.tenant_info.state')
                            ->label('State')
                            ->maxLength(100),
                        TextInput::make('data.tenant_info.postal_code')
                            ->label('Postal Code')
                            ->maxLength(10),
                        TextInput::make('data.tenant_info.contact_email')
                            ->label('Contact Email')
                            ->email(),
                        TextInput::make('data.tenant_info.contact_phone')
                            ->label('Contact Phone')
                            ->tel()
                            ->regex('/^\+?[1-9]\d{1,14}$/')
                            ->placeholder('+9198xxxxxx'),
                    ]),
            ])
            ->submitAction(
                Forms\Components\Actions\Action::make('create')
                    ->label('Create Tenant')
                    ->requiresConfirmation()
                    ->modalHeading('Create Tenant')
                    ->modalDescription('This will create a new tenant with provisioning status.')
                    ->action(fn () => $this->createTenant())
            );
    }

    public function createTenant(): void
    {
        try {
            $tenantInfo = $this->data['tenant_info'] ?? [];
            
            if (empty($tenantInfo['code']) || empty($tenantInfo['name'])) {
                Notification::make()
                    ->title('Validation Error')
                    ->body('Tenant name and code are required.')
                    ->danger()
                    ->send();
                return;
            }

            $this->tenant = DB::transaction(function () use ($tenantInfo) {
                $tenant = Tenant::create([
                    'code' => $tenantInfo['code'],
                    'name' => $tenantInfo['name'],
                    'status' => \App\Enums\TenantStatus::PROVISIONING,
                    'data' => [
                        'logo' => $tenantInfo['logo'] ?? null,
                        'campus_name' => $tenantInfo['campus_name'] ?? $tenantInfo['name'],
                        'campus_address' => [
                            'line1' => $tenantInfo['address_line1'] ?? null,
                            'line2' => $tenantInfo['address_line2'] ?? null,
                            'city' => $tenantInfo['city'] ?? null,
                            'state' => $tenantInfo['state'] ?? null,
                            'postal_code' => $tenantInfo['postal_code'] ?? null,
                        ],
                        'contact_email' => $tenantInfo['contact_email'] ?? null,
                        'contact_phone' => $tenantInfo['contact_phone'] ?? null,
                    ],
                ]);

                // Create campus (1 tenant = 1 campus)
                Campus::create([
                    'tenant_id' => $tenant->id,
                    'code' => $tenant->code . '-CAMPUS',
                    'name' => $tenantInfo['campus_name'] ?? $tenantInfo['name'],
                    'address' => [
                        'line1' => $tenantInfo['address_line1'] ?? null,
                        'line2' => $tenantInfo['address_line2'] ?? null,
                        'city' => $tenantInfo['city'] ?? null,
                        'state' => $tenantInfo['state'] ?? null,
                        'postal_code' => $tenantInfo['postal_code'] ?? null,
                    ],
                ]);

                return $tenant;
            });

            Notification::make()
                ->title('Tenant created successfully')
                ->body('The tenant has been created with provisioning status.')
                ->success()
                ->send();

            $this->redirect(route('filament.admin.resources.tenants.index'));

        } catch (\Exception $e) {
            Notification::make()
                ->title('Failed to create tenant')
                ->body($e->getMessage())
                ->danger()
                ->send();
            
            Log::error('Failed to create tenant', [
                'error' => $e->getMessage(),
            ]);
        }
    }

    protected function normalizeCampusAddress(array $tenantInfo): ?array
    {
        if (empty($tenantInfo)) {
            return null;
        }

        return [
            'line1' => $tenantInfo['address_line1'] ?? null,
            'line2' => $tenantInfo['address_line2'] ?? null,
            'city' => $tenantInfo['city'] ?? null,
            'state' => $tenantInfo['state'] ?? null,
            'postal_code' => $tenantInfo['postal_code'] ?? null,
        ];
    }

}

