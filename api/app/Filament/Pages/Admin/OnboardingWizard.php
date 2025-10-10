<?php

namespace App\Filament\Pages\Admin;

use App\Models\OnboardingWizard as WizardModel;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\ReadyCheckService;
use Filament\Actions;
use Filament\Forms;
use Filament\Forms\Components\Actions\Action as FormAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Grid;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\Wizard;
use Illuminate\Support\HtmlString;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class OnboardingWizard extends Page
{
    use AuthorizesRequests;

    protected static ?string $navigationIcon = 'heroicon-o-rocket-launch';

    protected static string $view = 'filament.pages.admin.onboarding-wizard';

    protected static ?string $navigationGroup = 'Onboarding';

    protected static ?int $navigationSort = 1;

    protected static ?string $navigationLabel = 'Onboarding Wizard';

    public ?WizardModel $wizardRecord = null;

    public array $wizard = [];

    public static function shouldRegisterNavigation(): bool
    {
        return auth()->user()?->can('viewAny', WizardModel::class) ?? false;
    }

    protected function getForms(): array
    {
        if (!config('features.onboarding_v2', false)) {
            // Fallback to original single-page wizard
            return [
                'tenantForm' => $this->makeTenantForm(),
                'campusForm' => $this->makeCampusForm(),
                'hostelForm' => $this->makeHostelForm(),
                'staffForm' => $this->makeStaffForm(),
            ];
        }

        return [
            'wizardForm' => $this->makeWizardForm(),
        ];
    }

    public function mount(OnboardingWizardService $service): void
    {
        $this->authorize('viewAny', WizardModel::class);

        $this->wizardRecord = WizardModel::query()->latest()->first() ?? $service->start();

        $this->refreshWizardState();
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('save')
                ->label('Save Progress')
                ->color('primary')
                ->action(fn (OnboardingWizardService $service, ReadyCheckService $ready) => $this->save($service, $ready))
                ->visible(fn (): bool => ! $this->isCompleted()),
            Actions\Action::make('ready_check')
                ->label('Run Ready Check')
                ->color('secondary')
                ->icon('heroicon-o-check-circle')
                ->action(fn (ReadyCheckService $service) => $this->refreshReadyCheck($service)),
            Actions\Action::make('provision')
                ->label('Launch')
                ->color('success')
                ->requiresConfirmation()
                ->disabled(fn (): bool => $this->isCompleted() || ! $this->hasProvisionPayload())
                ->action(fn (OnboardingWizardService $service, ReadyCheckService $ready) => $this->provision($service, $ready))
                ->visible(fn (): bool => $this->wizardRecord?->status !== 'completed'),
        ];
    }

    protected function makeWizardForm(): Form
    {
        return Form::make($this)
            ->schema([
                Wizard::make([
                    Wizard\Step::make('Tenant')
                        ->label('Tenant/College Details')
                        ->icon('heroicon-o-building-office')
                        ->schema([
                            Section::make('Basic Details')
                                ->schema([
                                    TextInput::make('wizard.tenant.name')
                                        ->label('College Name')
                                        ->required()
                                        ->maxLength(120)
                                        ->disabled($this->isCompleted())
                                        ->helperText('A unique code will be auto-generated from this name'),
                                    FileUpload::make('wizard.tenant.logo')
                                        ->label('College Logo')
                                        ->image()
                                        ->directory('branding/logos')
                                        ->maxSize(2048)
                                        ->acceptedFileTypes(['png', 'jpg', 'jpeg', 'gif'])
                                        ->disabled($this->isCompleted()),
                                ]),
                            Section::make('Rector Information')
                                ->schema([
                                    Grid::make(2)->schema([
                                        TextInput::make('wizard.tenant.rector_name')
                                            ->label('Rector Name')
                                            ->required()
                                            ->maxLength(120)
                                            ->disabled($this->isCompleted()),
                                        TextInput::make('wizard.tenant.rector_phone')
                                            ->label('Rector Phone')
                                            ->required()
                                            ->regex('/^[6-9]\d{9}$/')
                                            ->placeholder('9876543210')
                                            ->disabled($this->isCompleted()),
                                    ]),
                                ]),
                            Section::make('Address Information')
                                ->schema([
                                    TextInput::make('wizard.tenant.address.street')
                                        ->label('Street Address / Building Name')
                                        ->required()
                                        ->maxLength(255)
                                        ->disabled($this->isCompleted()),
                                    Grid::make(3)->schema([
                                        TextInput::make('wizard.tenant.address.city')
                                            ->label('City')
                                            ->required()
                                            ->maxLength(100)
                                            ->disabled($this->isCompleted()),
                                        TextInput::make('wizard.tenant.address.state')
                                            ->label('State')
                                            ->required()
                                            ->maxLength(100)
                                            ->disabled($this->isCompleted()),
                                        TextInput::make('wizard.tenant.address.pincode')
                                            ->label('Pincode')
                                            ->required()
                                            ->numeric()
                                            ->length(6)
                                            ->disabled($this->isCompleted()),
                                    ]),
                                    TextInput::make('wizard.tenant.address.country')
                                        ->label('Country')
                                        ->default('India')
                                        ->required()
                                        ->maxLength(100)
                                        ->disabled($this->isCompleted()),
                                ]),
                            Section::make('Contact Information')
                    ->schema([
                                    Grid::make(2)->schema([
                                        TextInput::make('wizard.tenant.contact.name')
                                            ->label('Contact Person Name')
                                            ->required()
                                            ->maxLength(120)
                                            ->disabled($this->isCompleted()),
                                        TextInput::make('wizard.tenant.contact.phone')
                                            ->label('Mobile Number')
                            ->required()
                                            ->regex('/^[6-9]\d{9}$/')
                                            ->placeholder('9876543210')
                            ->disabled($this->isCompleted()),
                                    ]),
                                    TextInput::make('wizard.tenant.contact.email')
                                        ->label('Email Address')
                                        ->email()
                            ->required()
                                        ->maxLength(255)
                                        ->disabled($this->isCompleted()),
                                ]),
                            Section::make('Add-on Modules')
                                ->schema([
                                    Grid::make(3)->schema([
                                        Toggle::make('wizard.tenant.addons.security')
                                            ->label('Security Module')
                                            ->default(false)
                                            ->disabled($this->isCompleted()),
                                        Toggle::make('wizard.tenant.addons.sports')
                                            ->label('Sports Module')
                                            ->default(false)
                                            ->disabled($this->isCompleted()),
                                        Toggle::make('wizard.tenant.addons.laundry')
                                            ->label('Laundry Module')
                                            ->default(false)
                            ->disabled($this->isCompleted()),
                    ]),
                                ]),
                        ]),

                    Wizard\Step::make('Campus')
                        ->label('Campus Details')
                        ->icon('heroicon-o-map-pin')
            ->schema([
                            Section::make('Campus Information')
                    ->schema([
                                    TextInput::make('wizard.campus.name')
                                        ->label('Campus Name')
                                        ->required()
                                        ->maxLength(120)
                                        ->disabled($this->isCompleted())
                                        ->helperText('Campus code will be auto-generated'),
                                    TextInput::make('wizard.campus.address')
                                        ->label('Campus Address')
                                        ->json()
                                        ->columnSpanFull()
                            ->disabled($this->isCompleted()),
                    ]),
                        ]),

                    Wizard\Step::make('Hostel')
                        ->label('Hostel Details')
                        ->icon('heroicon-o-home-modern')
            ->schema([
                            Section::make('Hostel Basic Info')
                    ->schema([
                                    TextInput::make('wizard.hostel.name')
                                        ->label('Hostel Name')
                                        ->required()
                                        ->maxLength(120)
                                        ->disabled($this->isCompleted())
                                        ->helperText('Hostel code will be auto-generated'),
                                    Select::make('wizard.hostel.gender_mode')
                                        ->label('Hostel Type')
                            ->options([
                                            'Male' => 'Boys',
                                            'Female' => 'Girls',
                                            'Coed' => 'Mixed',
                            ])
                            ->required()
                            ->disabled($this->isCompleted()),
                                    TextInput::make('wizard.hostel.location')
                                        ->label('Hostel Location')
                                        ->placeholder('e.g., North Campus Block A')
                                        ->maxLength(255)
                                        ->disabled($this->isCompleted()),
                                ]),
                            Section::make('Hostel Address')
                                ->schema([
                                    TextInput::make('wizard.hostel.address')
                                        ->label('Complete Address')
                                        ->json()
                                        ->columnSpanFull()
                                        ->disabled($this->isCompleted()),
                                ]),
                        ]),

                    Wizard\Step::make('Configuration')
                        ->label('Hostel Configuration')
                        ->icon('heroicon-o-cog-6-tooth')
                        ->schema([
                            Section::make('Floor & Room Configuration')
                                ->schema([
                                    Repeater::make('wizard.hostel_config.floors')
                                        ->label('Floors')
                                        ->schema([
                                            Grid::make(3)->schema([
                                                TextInput::make('number')
                                                    ->label('Floor Number')
                                                    ->required()
                                                    ->numeric()
                                                    ->minValue(0)
                                                    ->maxValue(99),
                                                TextInput::make('rooms')
                                                    ->label('Number of Rooms')
                            ->required()
                                                    ->numeric()
                                                    ->minValue(1)
                                                    ->maxValue(1000),
                                                Select::make('room_type')
                                                    ->label('Room Type')
                                                    ->options([
                                                        'Single' => 'Single',
                                                        'Double' => 'Double',
                                                        'Suite' => 'Suite',
                                                    ])
                                                    ->required(),
                                            ]),
                                        ])
                                        ->columns(1)
                                        ->defaultItems(1)
                                        ->disabled($this->isCompleted()),
                                ]),
                            Section::make('Amenities Selection')
                                ->schema([
                                    Select::make('wizard.hostel_config.amenities')
                                        ->label('Select Amenities')
                                        ->options([
                                            'wifi' => 'WiFi',
                                            'gym' => 'Gym',
                                            'laundry' => 'Laundry',
                                            'ac' => 'Air Conditioning',
                                            'mess' => 'Mess/Canteen',
                                            'study_room' => 'Study Room',
                                            'common_room' => 'Common Room',
                                            'security' => '24/7 Security',
                                        ])
                                        ->multiple()
                            ->disabled($this->isCompleted()),
                    ]),
                            Section::make('Modules/Packages Selection')
                                ->schema([
                                    Select::make('wizard.hostel_config.modules')
                                        ->label('Select Modules')
                                        ->options([
                                            'attendance_module' => 'Attendance Module',
                                            'gate_module' => 'Gate Management',
                                            'laundry_module' => 'Laundry Management',
                                            'sports_module' => 'Sports Management',
                                            'payments_module' => 'Payments Module',
                                            'notices_module' => 'Notices Module',
                                        ])
                                        ->multiple()
                                        ->disabled($this->isCompleted()),
                                ]),
                        ]),

                    Wizard\Step::make('Staff')
                        ->label('Staff Addition')
                        ->icon('heroicon-o-users')
                        ->schema([
                            Repeater::make('wizard.staff')
                                ->label('Staff Members')
                                ->schema([
                                    Section::make('Personal Information')
                                        ->schema([
                                            Grid::make(2)->schema([
                                                TextInput::make('name')
                                                    ->label('Full Name')
                                                    ->required()
                                                    ->maxLength(120),
                                                FileUpload::make('profile_photo')
                                                    ->label('Profile Photo')
                                                    ->image()
                                                    ->directory('staff/photos')
                                                    ->maxSize(2048)
                                                    ->acceptedFileTypes(['png', 'jpg', 'jpeg']),
                                            ]),
                                            Grid::make(2)->schema([
                                                Select::make('gender')
                                                    ->label('Gender')
                                                    ->options([
                                                        'Male' => 'Male',
                                                        'Female' => 'Female',
                                                        'Other' => 'Other',
                                                    ])
                                                    ->required(),
                                                TextInput::make('dob')
                                                    ->label('Date of Birth')
                                                    ->required()
                                                    ->placeholder('dd-mm-yyyy')
                                                    ->regex('/^\d{2}-\d{2}-\d{4}$/'),
                                            ]),
                                            Grid::make(2)->schema([
                                                TextInput::make('phone')
                                                    ->label('Mobile Number')
                                                    ->required()
                                                    ->regex('/^[6-9]\d{9}$/')
                                                    ->placeholder('9876543210')
                                                    ->unique('users', 'phone'),
                                                TextInput::make('username')
                                                    ->label('Username (Optional)')
                                                    ->maxLength(50)
                                                    ->unique('users', 'username')
                                                    ->helperText('Used for login if provided'),
                                            ]),
                                            Grid::make(2)->schema([
                                                Select::make('id_type')
                                                    ->label('ID Type')
                                                    ->options([
                                                        'PAN' => 'PAN Card',
                                                        'Aadhaar' => 'Aadhaar Card',
                                                        'Staff ID' => 'Staff ID',
                                                        'Passport' => 'Passport',
                                                    ])
                                                    ->required(),
                                                TextInput::make('id_number')
                                                    ->label('ID Number')
                                                    ->required()
                                                    ->maxLength(64),
                                            ]),
                                            Textarea::make('address')
                                                ->label('Complete Address')
                                                ->required()
                                                ->rows(3)
                                                ->columnSpanFull(),
                                        ]),
                                    Section::make('Role Assignment')
                                        ->schema([
                                            Grid::make(2)->schema([
                                                Select::make('role')
                                                    ->label('Role')
                                                    ->options([
                                                        'Rector' => 'Rector',
                                                        'Campus Manager' => 'Campus Manager',
                                                        'Warden' => 'Warden',
                                                        'Guard' => 'Guard',
                                                        'Laundry Manager' => 'Laundry Manager',
                                                        'Sports Manager' => 'Sports Manager',
                                                        'Staff' => 'Staff',
                                                    ])
                                                    ->required(),
                                                Select::make('campus_id')
                                                    ->label('Campus')
                                                    ->options(function () {
                                                        // This would need to be populated dynamically
                                                        return [];
                                                    })
                                                    ->required(),
                                            ]),
                                            Select::make('hostel_ids')
                                                ->label('Hostels')
                                                ->options(function () {
                                                    // This would need to be populated dynamically
                                                    return [];
                                                })
                                                ->multiple()
                                                ->required(),
                                            TextInput::make('location')
                                                ->label('Location')
                                                ->placeholder('e.g., Ground Floor, Security Gate')
                                                ->maxLength(255),
                                        ]),
                                    Section::make('Access Information')
            ->schema([
                                            Grid::make(2)->schema([
                                                TextInput::make('password')
                                                    ->label('Password')
                                                    ->password()
                                                    ->required()
                                                    ->minLength(8)
                                                    ->dehydrateStateUsing(fn ($state) => bcrypt($state)),
                                                Select::make('status')
                                                    ->label('Account Status')
                                                    ->options([
                                                        'Active' => 'Active',
                                                        'Inactive' => 'Inactive',
                                                    ])
                                                    ->default('Active')
                                                    ->required(),
                                            ]),
                                            TextInput::make('date_of_joining')
                                                ->label('Date of Joining')
                                                ->required()
                                                ->placeholder('dd-mm-yyyy')
                                                ->regex('/^\d{2}-\d{2}-\d{4}$/'),
                                        ]),
                                    Section::make('Emergency Contact')
                    ->schema([
                                            Grid::make(2)->schema([
                                                TextInput::make('emergency_contact_name')
                                                    ->label('Emergency Contact Name')
                            ->required()
                                                    ->maxLength(120),
                                                TextInput::make('emergency_contact_phone')
                                                    ->label('Emergency Contact Number')
                            ->required()
                                                    ->regex('/^[6-9]\d{9}$/')
                                                    ->placeholder('9876543210'),
                                            ]),
                                        ]),
                                    Section::make('Remarks')
                                        ->schema([
                                            Textarea::make('remarks')
                                                ->label('Additional Notes')
                                                ->rows(2)
                                                ->columnSpanFull(),
                                        ]),
                                ])
                                ->columns(1)
                                ->defaultItems(0)
                            ->disabled($this->isCompleted()),
                    ]),

                    Wizard\Step::make('Launch')
                        ->label('Review & Launch')
                        ->icon('heroicon-o-rocket-launch')
                        ->schema([
                            Section::make('Auto-Generated Codes (Preview)')
                                ->schema([
                                    Placeholder::make('codes_preview')
                                        ->label('')
                                        ->content(function () {
                                            $tenantName = $this->wizard['tenant']['name'] ?? 'Your College';
                                            $campusName = $this->wizard['campus']['name'] ?? 'Main Campus';
                                            $hostelName = $this->wizard['hostel']['name'] ?? 'Primary Hostel';
                                            
                                            $tenantCode = $this->generateTenantCode($tenantName);
                                            $campusCode = $this->generateCampusCode($campusName);
                                            $hostelCode = $this->generateHostelCode($hostelName);
                                            
                                            return new HtmlString("
                                                <div class='space-y-3 text-sm'>
                                                    <div class='flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200'>
                                                        <span class='font-medium text-gray-700'>Tenant Code:</span>
                                                        <code class='px-3 py-1 bg-blue-100 text-blue-800 font-mono rounded'>{$tenantCode}</code>
                                                    </div>
                                                    <div class='flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200'>
                                                        <span class='font-medium text-gray-700'>Campus Code:</span>
                                                        <code class='px-3 py-1 bg-green-100 text-green-800 font-mono rounded'>{$campusCode}</code>
                                                    </div>
                                                    <div class='flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200'>
                                                        <span class='font-medium text-gray-700'>Hostel Code:</span>
                                                        <code class='px-3 py-1 bg-purple-100 text-purple-800 font-mono rounded'>{$hostelCode}</code>
                                                    </div>
                                                    <p class='text-xs text-gray-500 mt-2'>These codes will be automatically assigned when you launch provisioning.</p>
                                                </div>
                                            ");
                                        }),
                                ]),
                            Section::make('Configuration Summary')
                                ->schema([
                                    Placeholder::make('summary_preview')
                                        ->label('')
                                        ->content(function () {
                                            $floors = $this->wizard['hostel_config']['floors'] ?? [];
                                            $totalRooms = collect($floors)->sum('rooms');
                                            $amenities = $this->wizard['hostel_config']['amenities'] ?? [];
                                            $modules = $this->wizard['hostel_config']['modules'] ?? [];
                                            $staff = $this->wizard['staff'] ?? [];
                                            
                                            $floorsList = collect($floors)->map(function ($floor) {
                                                return "Floor {$floor['number']}: {$floor['rooms']} {$floor['room_type']} rooms";
                                            })->implode('<br>');
                                            
                                            return new HtmlString("
                                                <div class='space-y-4 text-sm bg-gray-50 p-4 rounded-lg border border-gray-200'>
                                                    <div>
                                                        <p class='font-semibold text-gray-700 mb-2'>📊 Resources</p>
                                                        <div class='space-y-1 text-gray-600'>
                                                            <p>• <strong>Floors:</strong> " . count($floors) . "</p>
                                                            <p>• <strong>Total Rooms:</strong> {$totalRooms}</p>
                                                            <p>• <strong>Amenities Selected:</strong> " . count($amenities) . "</p>
                                                            <p>• <strong>Modules Enabled:</strong> " . count($modules) . "</p>
                                                            <p>• <strong>Staff Members:</strong> " . count($staff) . "</p>
                                                        </div>
                                                    </div>
                                                    
                                                    <div class='border-t border-gray-300 pt-3'>
                                                        <p class='font-semibold text-gray-700 mb-2'>🏢 Floor Configuration</p>
                                                        <div class='text-gray-600 text-xs space-y-1'>
                                                            {$floorsList}
                                                        </div>
                                                    </div>
                                                </div>
                                            ");
                                        }),
                                ]),
                        ]),
                ])
                ->skippable(false),
            ])
            ->statePath('wizard');
    }

    public function save(OnboardingWizardService $service, ReadyCheckService $ready): void
    {
        if ($this->isCompleted()) {
            Notification::make()
                ->title('Onboarding already completed')
                ->warning()
                ->send();

            return;
        }

        $this->persistPayload($ready);

        Notification::make()
            ->title('Onboarding wizard saved')
            ->success()
            ->send();
    }

    public function provision(OnboardingWizardService $service, ReadyCheckService $ready): void
    {
        if ($this->wizardRecord?->status === 'completed') {
            throw new AuthorizationException('Wizard already completed.');
        }

        $this->persistPayload($ready);

        $wizard = $service->provision($this->wizardRecord);
        $this->wizardRecord = $wizard;
        $this->refreshWizardState();

        Notification::make()
            ->title('Tenant provisioned')
            ->body('The tenant, campus, hostel, and staff accounts have been created.')
            ->success()
            ->send();
    }

    public function refreshReadyCheck(ReadyCheckService $service): void
    {
        $checks = $service->evaluate($this->wizardRecord);
        $this->wizardRecord->forceFill(['ready_checks' => $checks])->save();
        $this->refreshWizardState();

        Notification::make()
            ->title('Ready check updated')
            ->success()
            ->send();
    }

    private function validatePayload(array $payload): void
    {
        Validator::make($payload, [
            'wizard.tenant.name' => ['required', 'string', 'max:120'],
            'wizard.tenant.rector_name' => ['required', 'string', 'max:120'],
            'wizard.tenant.rector_phone' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'wizard.tenant.address.street' => ['required', 'string', 'max:255'],
            'wizard.tenant.address.city' => ['required', 'string', 'max:100'],
            'wizard.tenant.address.state' => ['required', 'string', 'max:100'],
            'wizard.tenant.address.pincode' => ['required', 'numeric', 'digits:6'],
            'wizard.tenant.address.country' => ['required', 'string', 'max:100'],
            'wizard.tenant.contact.name' => ['required', 'string', 'max:120'],
            'wizard.tenant.contact.phone' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'wizard.tenant.contact.email' => ['required', 'email', 'max:255'],
            'wizard.campus.name' => ['required', 'string', 'max:120'],
            'wizard.hostel.name' => ['required', 'string', 'max:120'],
            'wizard.hostel.gender_mode' => ['required', 'in:Male,Female,Coed'],
            'wizard.hostel_config.floors' => ['required', 'array', 'min:1'],
            'wizard.hostel_config.floors.*.number' => ['required', 'numeric', 'min:0', 'max:99'],
            'wizard.hostel_config.floors.*.rooms' => ['required', 'numeric', 'min:1', 'max:1000'],
            'wizard.hostel_config.floors.*.room_type' => ['required', 'in:Single,Double,Suite'],
            'wizard.staff' => ['required', 'array', 'min:1'],
            'wizard.staff.*.name' => ['required', 'string', 'max:120'],
            'wizard.staff.*.gender' => ['required', 'in:Male,Female,Other'],
            'wizard.staff.*.dob' => ['required', 'regex:/^\d{2}-\d{2}-\d{4}$/'],
            'wizard.staff.*.phone' => ['required', 'regex:/^[6-9]\d{9}$/', 'unique:users,phone'],
            'wizard.staff.*.id_type' => ['required', 'in:PAN,Aadhaar,Staff ID,Passport'],
            'wizard.staff.*.id_number' => ['required', 'string', 'max:64'],
            'wizard.staff.*.address' => ['required', 'string'],
            'wizard.staff.*.role' => ['required', 'string'],
            'wizard.staff.*.campus_id' => ['required', 'exists:campuses,id'],
            'wizard.staff.*.hostel_ids' => ['required', 'array', 'min:1'],
            'wizard.staff.*.password' => ['required', 'string', 'min:8'],
            'wizard.staff.*.status' => ['required', 'in:Active,Inactive'],
            'wizard.staff.*.date_of_joining' => ['required', 'regex:/^\d{2}-\d{2}-\d{4}$/'],
            'wizard.staff.*.emergency_contact_name' => ['required', 'string', 'max:120'],
            'wizard.staff.*.emergency_contact_phone' => ['required', 'regex:/^[6-9]\d{9}$/'],
        ])->validate();
    }

    private function persistPayload(ReadyCheckService $ready): void
    {
        $payload = $this->wizard;

        $this->validatePayload($payload);

        $this->wizardRecord->forceFill(['payload' => $payload])->save();

        $checks = $ready->evaluate($this->wizardRecord->refresh());
        $this->wizardRecord->forceFill(['ready_checks' => $checks])->save();

        $this->refreshWizardState();
    }

    private function refreshWizardState(): void
    {
        $this->wizardRecord = $this->wizardRecord?->fresh();

        $payload = $this->wizardRecord->payload ?? [];

        $this->wizard = $payload;
    }

    private function hasProvisionPayload(): bool
    {
        return collect([
            Arr::get($this->wizard, 'tenant.name'),
            Arr::get($this->wizard, 'campus.name'),
            Arr::get($this->wizard, 'hostel.name'),
            Arr::get($this->wizard, 'hostel.gender_mode'),
            Arr::get($this->wizard, 'staff'),
        ])->every(fn ($value) => filled($value));
    }

    private function isCompleted(): bool
    {
        return $this->wizardRecord?->status === 'completed';
    }

    // Original form methods for backward compatibility (v1)
    protected function makeTenantForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Tenant')
                    ->schema([
                        TextInput::make('tenant.name')
                            ->label('Tenant Name')
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('tenant.code')
                            ->label('Tenant Code')
                            ->required()
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('tenant');
    }

    protected function makeCampusForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Campus')
                    ->schema([
                        TextInput::make('campus.name')
                            ->label('Campus Name')
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('campus.code')
                            ->label('Campus Code')
                            ->required()
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('campus');
    }

    protected function makeHostelForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Hostel')
                    ->schema([
                        TextInput::make('hostel.name')
                            ->required()
                            ->disabled($this->isCompleted()),
                        Select::make('hostel.gender_mode')
                            ->options([
                                'Male' => 'Male',
                                'Female' => 'Female',
                                'Coed' => 'Coed',
                            ])
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('hostel.code')
                            ->label('Hostel Code')
                            ->required()
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('hostel');
    }

    protected function makeStaffForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('Staff Provisioning')
                    ->schema([
                        TextInput::make('staff.rector.phone')
                            ->label('Rector Phone')
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('staff.campus_manager.phone')
                            ->label('Campus Manager Phone')
                            ->required()
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('staff');
    }

    // Code generation helpers for auto-generating codes from names
    private function generateTenantCode(string $name): string
    {
        // Extract initials from multi-word names
        $words = preg_split('/\s+/', trim($name));
        $code = '';
        
        foreach ($words as $word) {
            if (!empty($word)) {
                $code .= strtoupper(substr($word, 0, 1));
            }
        }
        
        // If single word or too short, use first 6 characters
        if (strlen($code) < 3) {
            $code = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $name), 0, 6));
        }
        
        return substr($code, 0, 6);
    }

    private function generateCampusCode(string $name): string
    {
        // Simple: use first word uppercase, max 6 chars
        $words = preg_split('/\s+/', trim($name));
        $firstWord = $words[0] ?? 'MAIN';
        return strtoupper(substr($firstWord, 0, 6));
    }

    private function generateHostelCode(string $name): string
    {
        // Extract initials + sequential number
        $words = preg_split('/\s+/', trim($name));
        $code = '';
        
        foreach ($words as $word) {
            if (!empty($word)) {
                $code .= strtoupper(substr($word, 0, 1));
            }
        }
        
        // Add -01 suffix (can be incremented for multiple hostels)
        $initials = strlen($code) > 0 ? substr($code, 0, 3) : 'HST';
        return $initials . '-01';
    }
}
