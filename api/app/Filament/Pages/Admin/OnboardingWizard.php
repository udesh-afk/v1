<?php



/**
 * ====================================================================
 * FULL PRODUCTION ONBOARDING WIZARD - From MAP-HMS
 * ====================================================================
 * 
 * This is the complete, production-tested onboarding wizard
 * with all advanced features:
 * 
 * - Multi-step wizard (4 steps: College, Hostel, Configuration, Review)
 * - Auto-save on every field change
 * - Skippable steps
 * - Advanced progress tracking (12+ fields)
 * - Real-time validation with visual feedback
 * - Auto-generated codes from names
 * - Floor/room configuration with repeaters
 * - Summary preview with statistics
 * - Comprehensive error handling
 * 
 * File: app/Filament/Pages/Admin/OnboardingWizard.php
 * 
 * Requirements:
 * - Laravel 10+
 * - Filament v3
 * - PHP 8.2+
 * - PostgreSQL (or adjust for MySQL)
 * 
 * ====================================================================
 */



namespace App\Filament\Pages\Admin;



use App\Models\OnboardingWizard as WizardModel;
use App\Models\User;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\ReadyCheckService;
use App\Services\Onboarding\StaffRequirementService;
use App\Support\Roles;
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
    
    // Hide from navigation - use TenantOnboardingWizard instead
    protected static bool $shouldRegisterNavigation = false;

    public ?WizardModel $wizardRecord = null;

    public array $wizard = [];
    
    public bool $autoSaving = false;
    
    // Livewire hook - auto-save on any field change
    public function updated($propertyName): void
    {
        // Only auto-save wizard data changes
        if (str_starts_with($propertyName, 'wizard.')) {
            $this->autoSave();
        }
    }

    public static function shouldRegisterNavigation(): bool
    {
        return auth()->user()?->can('viewAny', WizardModel::class) ?? false;
    }

    protected function getForms(): array
    {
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
                ->label('💾 Save Progress')
                ->color('primary')
                ->icon('heroicon-o-bookmark')
                ->tooltip('Save your progress and continue later')
                ->action(fn (OnboardingWizardService $service, ReadyCheckService $ready) => $this->save($service, $ready))
                ->visible(fn (): bool => ! $this->isCompleted()),
            
            Actions\Action::make('ready_check')
                ->label('Run Ready Check')
                ->color('secondary')
                ->icon('heroicon-o-check-circle')
                ->action(fn (ReadyCheckService $service) => $this->refreshReadyCheck($service)),
            
            Actions\Action::make('provision')
                ->label('🚀 Launch')
                ->color('success')
                ->requiresConfirmation()
                ->disabled(fn (): bool => $this->isCompleted())
                ->action(fn (OnboardingWizardService $service, ReadyCheckService $ready) => $this->provision($service, $ready))
                ->visible(fn (): bool => $this->wizardRecord?->status !== 'completed'),

            Actions\Action::make('start_new')
                ->label('Start New Tenant')
                ->color('gray')
                ->icon('heroicon-o-plus-circle')
                ->requiresConfirmation()
                ->modalHeading('Start a new tenant onboarding?')
                ->modalDescription('This opens a fresh onboarding wizard while keeping the existing records.')
                ->modalSubmitActionLabel('Start Fresh Wizard')
                ->action(fn (OnboardingWizardService $service) => $this->startNewWizard($service)),
        ];
    }

    protected function makeWizardForm(): Form
    {
        return Form::make($this)
            ->schema([
                
                // ===============================================
                // WIZARD STEPS
                // ===============================================
                Wizard::make([
                    
                    // ===============================================
                    // STEP 1: COLLEGE & CAMPUS SETUP
                    // ===============================================
                    Wizard\Step::make('College')
                        ->label('College & Campus Setup')
                        ->icon('heroicon-o-building-office')
                        ->schema([
                            Section::make('College Information')
                                ->schema([
                                    TextInput::make('tenant.name')
                                        ->label('College Name')
                                        ->required()
                                        ->maxLength(120)
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted())
                                        ->helperText('A unique code will be auto-generated from this name'),
                                    
                                    TextInput::make('tenant.subdomain')
                                        ->label('Subdomain')
                                        ->required()
                                        ->regex('/^[a-z0-9][a-z0-9-]*[a-z0-9]$/')
                                        ->placeholder('myuniversity')
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) && preg_match('/^[a-z0-9][a-z0-9-]*[a-z0-9]$/', $state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) && preg_match('/^[a-z0-9][a-z0-9-]*[a-z0-9]$/', $state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted())
                                        ->helperText('Lowercase letters, numbers, and hyphens only. Will be: subdomain.doceframework.com'),
                                    
                                    FileUpload::make('tenant.logo')
                                        ->label('College Logo (Optional)')
                                        ->image()
                                        ->directory('branding/logos')
                                        ->maxSize(2048)
                                        ->acceptedFileTypes(['image/png', 'image/jpeg', 'image/jpg'])
                                        ->disabled($this->isCompleted())
                                        ->helperText('Recommended: Square image, 400x400px minimum, PNG or JPEG, max 2MB'),
                                ]),
                            
                            Section::make('Rector Information')
                                ->schema([
                                    Grid::make(2)->schema([
                                        TextInput::make('tenant.rector_name')
                                            ->label('Rector Name')
                                            ->required()
                                            ->maxLength(120)
                                            ->live(onBlur: true)
                                            ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                            ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                            ->disabled($this->isCompleted()),
                                        
                                        TextInput::make('tenant.rector_phone')
                                            ->label('Rector Phone')
                                            ->required()
                                            ->regex('/^[6-9]\d{9}$/')
                                            ->placeholder('9876543210')
                                            ->live(onBlur: true)
                                            ->suffixIcon(function ($state) {
                                                if (empty($state)) return 'heroicon-o-x-circle';
                                                if (preg_match('/^[6-9]\d{9}$/', $state)) return 'heroicon-o-check-circle';
                                                return 'heroicon-o-exclamation-triangle';
                                            })
                                            ->suffixIconColor(function ($state) {
                                                if (empty($state)) return 'gray';
                                                if (preg_match('/^[6-9]\d{9}$/', $state)) return 'success';
                                                return 'warning';
                                            })
                                            ->disabled($this->isCompleted()),
                                    ]),
                                    TextInput::make('tenant.rector_email')
                                        ->label('Rector Email')
                                        ->email()
                                        ->required()
                                        ->maxLength(255)
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->columnSpanFull()
                                        ->disabled($this->isCompleted()),
                                ]),

                            Section::make('College Management Contact')
                                ->schema([
                                    Grid::make(2)->schema([
                                        TextInput::make('tenant.college_mgmt_name')
                                            ->label('College Management Name')
                                            ->required()
                                            ->maxLength(120)
                                            ->live(onBlur: true)
                                            ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                            ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                            ->disabled($this->isCompleted()),

                                        TextInput::make('tenant.college_mgmt_phone')
                                            ->label('College Management Phone')
                                            ->required()
                                            ->regex('/^[6-9]\d{9}$/')
                                            ->placeholder('9876543210')
                                            ->live(onBlur: true)
                                            ->suffixIcon(function ($state) {
                                                if (empty($state)) return 'heroicon-o-x-circle';
                                                if (preg_match('/^[6-9]\d{9}$/', $state)) return 'heroicon-o-check-circle';
                                                return 'heroicon-o-exclamation-triangle';
                                            })
                                            ->suffixIconColor(function ($state) {
                                                if (empty($state)) return 'gray';
                                                if (preg_match('/^[6-9]\d{9}$/', $state)) return 'success';
                                                return 'warning';
                                            })
                                            ->disabled($this->isCompleted()),
                                    ]),
                                    TextInput::make('tenant.college_mgmt_email')
                                        ->label('College Management Email')
                                        ->email()
                                        ->required()
                                        ->maxLength(255)
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->columnSpanFull()
                                        ->disabled($this->isCompleted()),
                                ]),
                            
                            Section::make('Campus Information')
                                ->schema([
                                    TextInput::make('campus.name')
                                        ->label('Campus Name')
                                        ->required()
                                        ->maxLength(120)
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted())
                                        ->helperText('Campus code will be auto-generated from this name'),
                                ]),
                        ]),

                    // ===============================================
                    // STEP 2: HOSTEL DETAILS
                    // ===============================================
                    Wizard\Step::make('Hostel')
                        ->label('Hostel Details')
                        ->icon('heroicon-o-home-modern')
                        ->schema([
                            Section::make('Hostel Basic Info')
                                ->schema([
                                    TextInput::make('hostel.name')
                                        ->label('Hostel Name')
                                        ->required()
                                        ->maxLength(120)
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted())
                                        ->helperText('Hostel code will be auto-generated'),
                                    
                                    Select::make('hostel.gender_mode')
                                        ->label('Hostel Type')
                                        ->options([
                                            'Male' => 'Boys',
                                            'Female' => 'Girls',
                                            'Coed' => 'Mixed',
                                        ])
                                        ->required()
                                        ->live()
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted()),
                                    
                                    TextInput::make('hostel.location')
                                        ->label('Hostel Location (Optional)')
                                        ->placeholder('e.g., North Campus Block A')
                                        ->maxLength(255)
                                        ->live(onBlur: true)
                                        ->disabled($this->isCompleted()),
                                ]),
                            
                            Section::make('Hostel Address')
                                ->schema([
                                    TextInput::make('hostel.address.street')
                                        ->label('Street Address / Building Name')
                                        ->required()
                                        ->maxLength(255)
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted()),
                                    
                                    Grid::make(3)->schema([
                                        TextInput::make('hostel.address.city')
                                            ->label('City')
                                            ->required()
                                            ->maxLength(100)
                                            ->live(onBlur: true)
                                            ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                            ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                            ->disabled($this->isCompleted()),
                                        
                                        TextInput::make('hostel.address.state')
                                            ->label('State')
                                            ->required()
                                            ->maxLength(100)
                                            ->live(onBlur: true)
                                            ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                            ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                            ->disabled($this->isCompleted()),
                                        
                                        TextInput::make('hostel.address.pincode')
                                            ->label('Pincode')
                                            ->required()
                                            ->numeric()
                                            ->length(6)
                                            ->live(onBlur: true)
                                            ->suffixIcon(function ($state) {
                                                if (empty($state)) return 'heroicon-o-x-circle';
                                                if (preg_match('/^\d{6}$/', $state)) return 'heroicon-o-check-circle';
                                                return 'heroicon-o-exclamation-triangle';
                                            })
                                            ->suffixIconColor(function ($state) {
                                                if (empty($state)) return 'gray';
                                                if (preg_match('/^\d{6}$/', $state)) return 'success';
                                                return 'warning';
                                            })
                                            ->disabled($this->isCompleted()),
                                    ]),
                                ]),
                        ]),

                    // ===============================================
                    // STEP 3: STAFF ASSIGNMENT
                    // ===============================================
                    Wizard\Step::make('Staff')
                        ->label('Staff Assignment')
                        ->icon('heroicon-o-users')
                        ->schema([
                            Section::make('Assign Existing Staff')
                                ->description('Select staff members from the central pool to provision with this tenant.')
                                ->schema([
                                    Grid::make(2)->schema([
                                        Select::make('staff_map.campus_manager')
                                            ->label('Campus Manager')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::CAMPUS_MANAGER))
                                            ->required()
                                            ->searchable()
                                            ->preload()
                                            ->helperText('Choose a campus manager from the central pool.')
                                            ->disabled($this->isCompleted()),

                                        Select::make('staff_map.warden')
                                            ->label('Warden')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::WARDEN))
                                            ->required()
                                            ->searchable()
                                            ->preload()
                                            ->disabled($this->isCompleted()),

                                        Select::make('staff_map.guard')
                                            ->label('Guard')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::GUARD))
                                            ->required()
                                            ->searchable()
                                            ->preload()
                                            ->disabled($this->isCompleted()),

                                        Select::make('staff_map.hk_supervisor')
                                            ->label('HK Supervisor')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::HK_SUPERVISOR))
                                            ->required()
                                            ->searchable()
                                            ->preload()
                                            ->disabled($this->isCompleted()),

                                        Select::make('staff_map.rm_supervisor')
                                            ->label('RM Supervisor')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::RM_SUPERVISOR))
                                            ->required()
                                            ->searchable()
                                            ->preload()
                                            ->disabled($this->isCompleted()),

                                        Select::make('staff_map.laundry_manager')
                                            ->label('Laundry Manager')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::LAUNDRY_MANAGER))
                                            ->required()
                                            ->searchable()
                                            ->preload()
                                            ->disabled($this->isCompleted()),

                                        Select::make('staff_map.sports_manager')
                                            ->label('Sports Manager')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::SPORTS_MANAGER))
                                            ->required()
                                            ->searchable()
                                            ->preload()
                                            ->disabled($this->isCompleted()),
                                    ]),
                                ])
                                ->columns(1),

                            Section::make('College Representatives')
                                ->description('Optionally assign rector and college management contacts from the central pool.')
                                ->schema([
                                    Grid::make(2)->schema([
                                        Select::make('staff_map.rector')
                                            ->label('Rector (Optional)')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::RECTOR))
                                            ->searchable()
                                            ->preload()
                                            ->placeholder('Select rector')
                                            ->disabled($this->isCompleted()),

                                        Select::make('staff_map.college_mgmt')
                                            ->label('College Management (Optional)')
                                            ->options(fn () => $this->getUnassignedStaffOptions(Roles::COLLEGE_MANAGEMENT))
                                            ->searchable()
                                            ->preload()
                                            ->placeholder('Select college management staff')
                                            ->disabled($this->isCompleted()),
                                    ]),
                                ])
                                ->columns(1),
                        ]),

                    // ===============================================
                    // STEP 4: HOSTEL CONFIGURATION
                    // ===============================================
                    Wizard\Step::make('Configuration')
                        ->label('Hostel Configuration')
                        ->icon('heroicon-o-cog-6-tooth')
                        ->schema([
                            Section::make('Floor & Room Configuration')
                                ->schema([
                                    Repeater::make('hostel_config.floors')
                                        ->label('Floors')
                                        ->schema([
                                            Grid::make(3)->schema([
                                                TextInput::make('number')
                                                    ->label('Floor Number')
                                                    ->required()
                                                    ->numeric()
                                                    ->minValue(0)
                                                    ->maxValue(99)
                                                    ->live(onBlur: true)
                                                    ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                                    ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray'),
                                                
                                                TextInput::make('rooms')
                                                    ->label('Number of Rooms')
                                                    ->required()
                                                    ->numeric()
                                                    ->minValue(1)
                                                    ->maxValue(1000)
                                                    ->live(onBlur: true)
                                                    ->suffixIcon(fn ($state) => filled($state) && $state > 0 ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                                    ->suffixIconColor(fn ($state) => filled($state) && $state > 0 ? 'success' : 'gray'),
                                                
                                                Select::make('room_type')
                                                    ->label('Room Type')
                                                    ->options([
                                                        'Single' => 'Single',
                                                        'Double' => 'Double',
                                                        'Suite' => 'Suite',
                                                    ])
                                                    ->required()
                                                    ->live()
                                                    ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                                    ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray'),
                                            ]),
                                        ])
                                        ->columns(1)
                                        ->defaultItems(1)
                                        ->live()
                                        ->disabled($this->isCompleted()),
                                ]),
                            
                            Section::make('Amenities Selection')
                                ->schema([
                                    Select::make('hostel_config.amenities')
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
                                    Select::make('hostel_config.modules')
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

                    // ===============================================
                    // STEP 4: REVIEW & LAUNCH
                    // ===============================================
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
                                            $totalRooms = collect($floors)->sum(fn ($floor) => (int) ($floor['rooms'] ?? 0));
                                            $amenities = collect($this->wizard['hostel_config']['amenities'] ?? [])->filter()->values();
                                            $modules = collect($this->wizard['hostel_config']['modules'] ?? [])->filter()->values();
                                            $staffPayload = collect($this->resolveStaffPayload());
                                            $rectorName = data_get($this->wizard, 'tenant.rector_name');
                                            $rectorPhone = data_get($this->wizard, 'tenant.rector_phone');
                                            $rectorEmail = data_get($this->wizard, 'tenant.rector_email');
                                            $collegeMgmtName = data_get($this->wizard, 'tenant.college_mgmt_name');
                                            $collegeMgmtPhone = data_get($this->wizard, 'tenant.college_mgmt_phone');
                                            $collegeMgmtEmail = data_get($this->wizard, 'tenant.college_mgmt_email');
                                            
                                            $floorsList = collect($floors)->map(function ($floor) {
                                                $number = $floor['number'] ?? '?';
                                                $rooms = $floor['rooms'] ?? '?';
                                                $type = $floor['room_type'] ?? 'rooms';
                                                return "Floor {$number}: {$rooms} {$type} rooms";
                                            })->implode('<br>');

                                            $amenityList = $amenities->map(fn ($key) => Str::headline($key))->implode(', ');
                                            $moduleList = $modules->map(fn ($key) => Str::headline($key))->implode(', ');
                                            $staffList = $staffPayload->map(fn ($staff) => "{$staff['role']}: {$staff['name']}")->implode('<br>');
                                            $missingRoles = $this->getMissingRequiredStaffRoles();
                                            $contactList = collect([
                                                $rectorName ? sprintf(
                                                    '<p>• <strong>Rector:</strong> %s<br><span class="text-xs text-gray-500">📞 %s &nbsp;|&nbsp; ✉️ %s</span></p>',
                                                    \e($rectorName),
                                                    \e($rectorPhone ?? '—'),
                                                    \e($rectorEmail ?? '—')
                                                ) : null,
                                                $collegeMgmtName ? sprintf(
                                                    '<p>• <strong>College Management:</strong> %s<br><span class="text-xs text-gray-500">📞 %s &nbsp;|&nbsp; ✉️ %s</span></p>',
                                                    \e($collegeMgmtName),
                                                    \e($collegeMgmtPhone ?? '—'),
                                                    \e($collegeMgmtEmail ?? '—')
                                                ) : null,
                                            ])->filter()->implode('');
                                            
                                            return new HtmlString("
                                                <div class='space-y-4 text-sm bg-gray-50 p-4 rounded-lg border border-gray-200'>
                                                    <div>
                                                        <p class='font-semibold text-gray-700 mb-2'>👥 College Contacts</p>
                                                        <div class='space-y-2 text-gray-600 text-xs'>
                                                            " . ($contactList ?: '<p class="text-gray-500">Contact details pending.</p>') . "
                                                        </div>
                                                    </div>
                                                    
                                                    <div>
                                                        <p class='font-semibold text-gray-700 mb-2'>📊 Resources</p>
                                                        <div class='space-y-1 text-gray-600'>
                                                            <p>• <strong>Floors:</strong> " . count($floors) . "</p>
                                                            <p>• <strong>Total Rooms:</strong> {$totalRooms}</p>
                                                            <p>• <strong>Amenities Selected:</strong> " . $amenities->count() . "</p>
                                                            <p>• <strong>Modules Enabled:</strong> " . $modules->count() . "</p>
                                                            <p>• <strong>Staff Members:</strong> " . $staffPayload->count() . "</p>
                                                        </div>
                                                    </div>
                                                    
                                                    <div class='border-t border-gray-300 pt-3'>
                                                        <p class='font-semibold text-gray-700 mb-2'>🏢 Floor Configuration</p>
                                                        <div class='text-gray-600 text-xs space-y-1'>
                                                            {$floorsList}
                                                        </div>
                                                    </div>

                                                    <div class='border-t border-gray-300 pt-3'>
                                                        <p class='font-semibold text-gray-700 mb-2'>🧑‍🤝‍🧑 Staff Assignment</p>
                                                        <div class='text-gray-600 text-xs space-y-1'>
                                                            " . ($staffList ?: 'No staff assigned yet.') . "
                                                        </div>
                                                        " . ($missingRoles->isNotEmpty()
                                                            ? "<div class='mt-2 p-2 rounded bg-amber-100 text-amber-700 text-xs'>
                                                                <strong>Action needed:</strong> Assign the following roles before launch:
                                                                <br>" . $missingRoles->map(fn($role) => '• ' . Str::headline($role))->implode('<br>') . "
                                                            </div>"
                                                            : ''
                                                        ) . "
                                                    </div>

                                                    <div class='grid gap-3 border-t border-gray-300 pt-3 md:grid-cols-2'>
                                                        <div>
                                                            <p class='font-semibold text-gray-700 mb-2'>🏷️ Amenities</p>
                                                            <p class='text-gray-600 text-xs'>" . ($amenityList ?: 'No amenities selected.') . "</p>
                                                        </div>
                                                        <div>
                                                            <p class='font-semibold text-gray-700 mb-2'>📦 Modules</p>
                                                            <p class='text-gray-600 text-xs'>" . ($moduleList ?: 'No modules selected.') . "</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ");
                                        }),
                                ]),

                            Section::make('Ready Check Status')
                                ->schema([
                                    Placeholder::make('ready_check_flags')
                                        ->label('')
                                        ->content(function () {
                                            $checks = collect($this->wizardRecord?->ready_checks ?? []);

                                            if ($checks->isEmpty()) {
                                                return new HtmlString("<p class='text-sm text-gray-500'>Run a ready check to see provisioning prerequisites.</p>");
                                            }

                                            $items = $checks->map(function ($passed, $key) {
                                                $label = Str::headline(str_replace('_', ' ', $key));
                                                $icon = $passed ? '✅' : '⚠️';
                                                $color = $passed ? 'text-green-600' : 'text-amber-600';
                                                return "<li class='{$color} flex items-center gap-2'><span>{$icon}</span><span>{$label}</span></li>";
                                            })->implode('');

                                            return new HtmlString("
                                                <ul class='text-sm space-y-1'>
                                                    {$items}
                                                </ul>
                                            ");
                                        }),
                                ]),
                        ]),
                ])
                ->skippable(true),  // Allow users to skip steps and save partial data
            ])
            ->statePath('wizard');
    }

    // ===============================================
    // ACTION HANDLERS
    // ===============================================

    public function save(OnboardingWizardService $service, ReadyCheckService $ready): void
    {
        if ($this->isCompleted()) {
            Notification::make()
                ->title('Onboarding already completed')
                ->warning()
                ->send();

            return;
        }

        // Skip validation on save - allow partial/incomplete data
        $this->persistPayload($ready, skipValidation: true);

        Notification::make()
            ->title('Progress saved successfully')
            ->body('You can continue the onboarding process anytime. Your progress has been saved.')
            ->success()
            ->duration(5000)
            ->send();
    }
    
    public function autoSave(): void
    {
        if ($this->isCompleted() || $this->autoSaving) {
            return;
        }
        
        $this->autoSaving = true;
        
        try {
            // Save without validation - allow partial data
            $payload = $this->wizard;
            $payload['staff'] = $this->normalizeStaffPayload(
                $payload['staff_map'] ?? [],
                $payload['staff'] ?? []
            );
            $this->wizard = $payload;
            if (isset($payload['wizard'])) {
                $this->wizardRecord->forceFill(['payload' => $payload])->save();
            } else {
                $this->wizardRecord->forceFill(['payload' => ['wizard' => $payload]])->save();
            }
            
            // Update ready checks silently
            $checks = app(ReadyCheckService::class)->evaluate($this->wizardRecord->refresh());
            $this->wizardRecord->forceFill(['ready_checks' => $checks])->save();
            
        } catch (\Exception $e) {
            // Silent fail on auto-save
        } finally {
            $this->autoSaving = false;
        }
    }

    public function provision(OnboardingWizardService $service, ReadyCheckService $ready): void
    {
        if ($this->wizardRecord?->status === 'completed') {
            throw new AuthorizationException('Wizard already completed.');
        }

        try {
            // Validate all required fields before provisioning
            $this->persistPayload($ready, skipValidation: false);

            $wizard = $service->provision($this->wizardRecord);
            $this->wizardRecord = $wizard;
            $this->refreshWizardState();

            if ($wizard->status === 'processing') {
                Notification::make()
                    ->title('Provisioning started')
                    ->body('We are setting up the tenant in the background. This may take up to a minute.')
                    ->success()
                    ->duration(8000)
                    ->send();
            } else {
                Notification::make()
                    ->title('🎉 Tenant provisioned successfully!')
                    ->body('The tenant, campus, hostel, rooms, and staff accounts have been created.')
                    ->success()
                    ->duration(10000)
                    ->send();
            }
            
            \Log::info('Tenant provisioning queued', [
                'wizard_id' => $wizard->id,
                'tenant_id' => $wizard->tenant_id ?? null,
                'status' => $wizard->status,
            ]);
            
        } catch (\Illuminate\Database\UniqueConstraintViolationException $e) {
            Notification::make()
                ->title('❌ Tenant code already exists')
                ->body('A tenant with this code already exists. Try a different college name or subdomain.')
                ->danger()
                ->duration(10000)
                ->send();
                
            \Log::error('Tenant provision failed - duplicate code', [
                'wizard_id' => $this->wizardRecord->id,
                'error' => $e->getMessage(),
            ]);
            
        } catch (\Exception $e) {
            Notification::make()
                ->title('❌ Provisioning failed')
                ->body('Error: ' . $e->getMessage())
                ->danger()
                ->duration(15000)
                ->send();
                
            \Log::error('Tenant provision failed', [
                'wizard_id' => $this->wizardRecord->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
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

    // ===============================================
    // HELPER METHODS
    // ===============================================

    private function validatePayload(array $payload): void
    {
        // Wrap payload to match validation rule paths
        $dataToValidate = ['wizard' => $payload];
        
        Validator::make($dataToValidate, [
            // College & Campus
            'wizard.tenant.name' => ['required', 'string', 'max:120'],
            'wizard.tenant.subdomain' => ['required', 'string', 'regex:/^[a-z0-9][a-z0-9-]*[a-z0-9]$/', 'max:63'],
            'wizard.tenant.rector_name' => ['required', 'string', 'max:120'],
            'wizard.tenant.rector_phone' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'wizard.tenant.rector_email' => ['required', 'email', 'max:255'],
            'wizard.tenant.college_mgmt_name' => ['required', 'string', 'max:120'],
            'wizard.tenant.college_mgmt_phone' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'wizard.tenant.college_mgmt_email' => ['required', 'email', 'max:255'],
            'wizard.campus.name' => ['required', 'string', 'max:120'],
            
            // Hostel Details
            'wizard.hostel.name' => ['required', 'string', 'max:120'],
            'wizard.hostel.gender_mode' => ['required', 'in:Male,Female,Coed'],
            'wizard.hostel.address.street' => ['required', 'string', 'max:255'],
            'wizard.hostel.address.city' => ['required', 'string', 'max:100'],
            'wizard.hostel.address.state' => ['required', 'string', 'max:100'],
            'wizard.hostel.address.pincode' => ['required', 'numeric', 'digits:6'],
            
            // Hostel Configuration
            'wizard.hostel_config.floors' => ['required', 'array', 'min:1'],
            'wizard.hostel_config.floors.*.number' => ['required', 'numeric', 'min:0', 'max:99'],
            'wizard.hostel_config.floors.*.rooms' => ['required', 'numeric', 'min:1', 'max:1000'],
            'wizard.hostel_config.floors.*.room_type' => ['required', 'in:Single,Double,Suite'],
        ])->validate();
    }

    private function persistPayload(ReadyCheckService $ready, bool $skipValidation = false): void
    {
        $payload = $this->wizard;
        $payload['staff'] = $this->normalizeStaffPayload(
            $payload['staff_map'] ?? [],
            $payload['staff'] ?? []
        );

        if (!$skipValidation) {
            $this->validatePayload($payload);
        }

        if (isset($payload['wizard'])) {
            $this->wizardRecord->forceFill(['payload' => $payload])->save();
        } else {
            $this->wizardRecord->forceFill(['payload' => ['wizard' => $payload]])->save();
        }

        $checks = $ready->evaluate($this->wizardRecord->refresh());
        $this->wizardRecord->forceFill(['ready_checks' => $checks])->save();

        $this->refreshWizardState();
    }

    private function refreshWizardState(): void
    {
        $this->wizardRecord = $this->wizardRecord?->fresh();
        $payload = $this->wizardRecord->payload ?? [];
        $wizardState = $payload['wizard'] ?? $payload;
        $wizardState['staff_map'] = $wizardState['staff_map'] ?? [];
        $wizardState['hostel_config']['floors'] = array_values(collect($wizardState['hostel_config']['floors'] ?? [])->map(function ($floor) {
            return [
                'number' => $floor['number'] ?? null,
                'rooms' => isset($floor['rooms']) ? (int) $floor['rooms'] : null,
                'room_type' => $floor['room_type'] ?? null,
            ];
        })->all());
        $wizardState['hostel_config']['amenities'] = array_values(array_filter((array) ($wizardState['hostel_config']['amenities'] ?? []), fn($value) => !empty($value)));
        $wizardState['hostel_config']['modules'] = array_values(array_filter((array) ($wizardState['hostel_config']['modules'] ?? []), fn($value) => !empty($value)));
        $wizardState['staff'] = $this->normalizeStaffPayload(
            $wizardState['staff_map'],
            $wizardState['staff'] ?? []
        );
        $this->wizard = $wizardState;
    }

    private function startNewWizard(OnboardingWizardService $service): void
    {
        $this->wizardRecord = $service->start();
        $this->wizard = [
            'staff_map' => [],
            'staff' => [],
        ];
        $this->wizardRecord->forceFill(['payload' => ['wizard' => $this->wizard]])->save();
        $this->refreshWizardState();

        Notification::make()
            ->title('Fresh onboarding wizard started')
            ->body('Enter the details for the new tenant.')
            ->success()
            ->send();
    }

    private function hasProvisionPayload(): bool
    {
        return collect([
            Arr::get($this->wizard, 'tenant.name'),
            Arr::get($this->wizard, 'tenant.subdomain'),
            Arr::get($this->wizard, 'campus.name'),
            Arr::get($this->wizard, 'hostel.name'),
            Arr::get($this->wizard, 'hostel.gender_mode'),
            Arr::get($this->wizard, 'hostel_config.floors'),
        ])->every(fn ($value) => filled($value));
    }

    private function isCompleted(): bool
    {
        return $this->wizardRecord?->status === 'completed';
    }

    private function hasRequiredStaffPayload(): bool
    {
        $service = app(StaffRequirementService::class);
        $staff = $this->resolveStaffPayload();

        return $service->missingFromPayload($staff)->isEmpty();
    }

    private function getMissingRequiredStaffRoles(): \Illuminate\Support\Collection
    {
        $service = app(StaffRequirementService::class);

        return $service->missingFromPayload($this->resolveStaffPayload());
    }

    /**
     * Compute the current staff payload from the wizard state.
     */
    private function resolveStaffPayload(): array
    {
        $payload = $this->normalizeStaffPayload(
            $this->wizard['staff_map'] ?? [],
            $this->wizard['staff'] ?? []
        );

        // Keep the live state in sync so downstream consumers stay consistent.
        $this->wizard['staff'] = $payload;

        return $payload;
    }

    private function getUnassignedStaffOptions(string $role): array
    {
        return User::query()
            ->whereNull('tenant_id')
            ->whereHas('roles', fn ($query) => $query->where('name', $role))
            ->orderBy('name')
            ->get(['id', 'name', 'phone'])
            ->mapWithKeys(function (User $user) {
                $label = $user->phone
                    ? "{$user->name} ({$user->phone})"
                    : $user->name;
                return [$user->id => $label];
            })
            ->toArray();
    }

    private function normalizeStaffPayload(array $staffMap, array $existingStaff = []): array
    {
        $normalized = collect($staffMap)
            ->filter()
            ->map(function ($userId, $key) {
                $role = $this->mapStaffKeyToRole((string) $key);
                if (!$role) {
                    return null;
                }

                $user = User::find($userId);
                if (!$user) {
                    return null;
                }

                return [
                    'user_id' => (string) $user->id,
                    'role' => $role,
                    'name' => $user->name,
                    'phone' => $user->phone,
                    'email' => $user->email,
                ];
            })
            ->filter()
            ->values();

        $manual = collect($existingStaff)
            ->filter(fn ($staff) => empty($staff['user_id']))
            ->values();

        return $normalized
            ->merge($manual)
            ->filter(fn ($staff) => !empty($staff['role']))
            ->values()
            ->all();
    }

    private function mapStaffKeyToRole(string $key): ?string
    {
        return match ($key) {
            'campus_manager' => Roles::CAMPUS_MANAGER,
            'warden' => Roles::WARDEN,
            'guard' => Roles::GUARD,
            'hk_supervisor' => Roles::HK_SUPERVISOR,
            'rm_supervisor' => Roles::RM_SUPERVISOR,
            'laundry_manager' => Roles::LAUNDRY_MANAGER,
            'sports_manager' => Roles::SPORTS_MANAGER,
            'rector' => Roles::RECTOR,
            'college_mgmt' => Roles::COLLEGE_MANAGEMENT,
            default => null,
        };
    }

    // ===============================================
    // CODE GENERATION HELPERS
    // ===============================================

    private function generateTenantCode(string $name): string
    {
        $words = preg_split('/\s+/', trim($name));
        $code = '';
        
        foreach ($words as $word) {
            if (!empty($word)) {
                $code .= strtoupper(substr($word, 0, 1));
            }
        }
        
        if (strlen($code) < 3) {
            $code = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $name), 0, 6));
        }
        
        return substr($code, 0, 6);
    }

    private function generateCampusCode(string $name): string
    {
        $words = preg_split('/\s+/', trim($name));
        $firstWord = $words[0] ?? 'MAIN';
        return strtoupper(substr($firstWord, 0, 6));
    }

    private function generateHostelCode(string $name): string
    {
        $words = preg_split('/\s+/', trim($name));
        $code = '';
        
        foreach ($words as $word) {
            if (!empty($word)) {
                $code .= strtoupper(substr($word, 0, 1));
            }
        }
        
        $initials = strlen($code) > 0 ? substr($code, 0, 3) : 'HST';
        return $initials . '-01';
    }
}
