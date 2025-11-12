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
use Filament\Forms\Components\CheckboxList;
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

    protected static ?string $navigationGroup = null;

    protected static ?int $navigationSort = 2;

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
        return \Illuminate\Support\Facades\Auth::user()?->can('viewAny', WizardModel::class) ?? false;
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
                    Wizard\Step::make('College')
                        ->label('College & Campus Setup')
                        ->icon('heroicon-o-building-office')
                        ->schema([
                            Section::make('College Information')
                                ->schema([
                                    TextInput::make('wizard.tenant.name')
                                        ->label('College Name')
                                        ->required()
                                        ->maxLength(120)
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted())
                                        ->helperText('A unique code will be auto-generated from this name'),
                                    TextInput::make('wizard.tenant.subdomain')
                                        ->label('Subdomain')
                                        ->required()
                                        ->regex('/^[a-z0-9][a-z0-9-]*[a-z0-9]$/')
                                        ->placeholder('myuniversity')
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) && preg_match('/^[a-z0-9][a-z0-9-]*[a-z0-9]$/', $state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) && preg_match('/^[a-z0-9][a-z0-9-]*[a-z0-9]$/', $state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted())
                                        ->helperText('Lowercase letters, numbers, and hyphens only. Will be: subdomain.yourapp.com'),
                                    FileUpload::make('wizard.tenant.logo')
                                        ->label('College Logo (Optional)')
                                        ->image()
                                        ->directory('branding/logos')
                                        ->maxSize(2048)
                                        ->acceptedFileTypes(['image/png', 'image/jpeg', 'image/jpg'])
                                        ->disabled($this->isCompleted())
                                        ->helperText('Optional: If not uploaded, default MAP logo will be used for all tenant-based panels.')
                                        ->imagePreviewHeight('150px')
                                        ->visibility('public')
                                        ->deletable(true),
                                ]),
                            Section::make('Rector Information')
                                ->schema([
                                    Grid::make(2)->schema([
                                        TextInput::make('wizard.tenant.rector_name')
                                            ->label('Rector Name')
                                            ->required()
                                            ->maxLength(120)
                                            ->live(onBlur: true)
                                            ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                            ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                            ->disabled($this->isCompleted()),
                                        TextInput::make('wizard.tenant.rector_phone')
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
                                            ->disabled($this->isCompleted())
                                            ->helperText('Phone number for the default Rector account'),
                                    ]),
                                ]),
                            Section::make('Campus Manager Information')
                                ->schema([
                                    Grid::make(2)->schema([
                                        TextInput::make('wizard.tenant.campus_manager_name')
                                            ->label('Campus Manager Name')
                                            ->maxLength(120)
                                            ->live(onBlur: true)
                                            ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                            ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                            ->disabled($this->isCompleted())
                                            ->helperText('Optional: Name for the default Campus Manager account'),
                                        TextInput::make('wizard.tenant.campus_manager_phone')
                                            ->label('Campus Manager Phone')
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
                                            ->disabled($this->isCompleted())
                                            ->helperText('Optional: Phone number for the default Campus Manager account'),
                                    ]),
                                ]),
                            Section::make('Campus Information')
                                ->schema([
                                    TextInput::make('wizard.campus.name')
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
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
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
                                        ->live()
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                            ->disabled($this->isCompleted()),
                                    TextInput::make('wizard.hostel.location')
                                        ->label('Hostel Location (Optional)')
                                        ->placeholder('e.g., North Campus Block A')
                                        ->maxLength(255)
                                        ->live(onBlur: true)
                                        ->disabled($this->isCompleted()),
                                ]),
                            Section::make('Hostel Address')
                                ->schema([
                                    TextInput::make('wizard.hostel.address.street')
                                        ->label('Street Address / Building Name')
                                        ->required()
                                        ->maxLength(255)
                                        ->live(onBlur: true)
                                        ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                        ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                        ->disabled($this->isCompleted()),
                                    Grid::make(3)->schema([
                                        Select::make('wizard.hostel.address.state')
                                            ->label('State')
                                            ->options([
                                                'Andhra Pradesh' => 'Andhra Pradesh',
                                                'Arunachal Pradesh' => 'Arunachal Pradesh',
                                                'Assam' => 'Assam',
                                                'Bihar' => 'Bihar',
                                                'Chhattisgarh' => 'Chhattisgarh',
                                                'Goa' => 'Goa',
                                                'Gujarat' => 'Gujarat',
                                                'Haryana' => 'Haryana',
                                                'Himachal Pradesh' => 'Himachal Pradesh',
                                                'Jharkhand' => 'Jharkhand',
                                                'Karnataka' => 'Karnataka',
                                                'Kerala' => 'Kerala',
                                                'Madhya Pradesh' => 'Madhya Pradesh',
                                                'Maharashtra' => 'Maharashtra',
                                                'Manipur' => 'Manipur',
                                                'Meghalaya' => 'Meghalaya',
                                                'Mizoram' => 'Mizoram',
                                                'Nagaland' => 'Nagaland',
                                                'Odisha' => 'Odisha',
                                                'Punjab' => 'Punjab',
                                                'Rajasthan' => 'Rajasthan',
                                                'Sikkim' => 'Sikkim',
                                                'Tamil Nadu' => 'Tamil Nadu',
                                                'Telangana' => 'Telangana',
                                                'Tripura' => 'Tripura',
                                                'Uttar Pradesh' => 'Uttar Pradesh',
                                                'Uttarakhand' => 'Uttarakhand',
                                                'West Bengal' => 'West Bengal',
                                                'Delhi' => 'Delhi',
                                                'Puducherry' => 'Puducherry',
                                            ])
                                            ->required()
                                            ->searchable()
                                            ->live()
                                            ->reactive()
                                            ->afterStateUpdated(fn ($state, callable $set) => $set('wizard.hostel.address.city', null))
                                            ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                            ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                            ->disabled($this->isCompleted()),
                                        Select::make('wizard.hostel.address.city')
                                            ->label('City')
                                            ->options(function (callable $get) {
                                                $state = $get('wizard.hostel.address.state');
                                                if (!$state) {
                                                    return [];
                                                }
                                                
                                                // Load state-city mapping from JSON file
                                                $mappingPath = storage_path('app/state-city-mapping.json');
                                                if (file_exists($mappingPath)) {
                                                    $mapping = json_decode(file_get_contents($mappingPath), true);
                                                    if (isset($mapping[$state])) {
                                                        return array_combine($mapping[$state], $mapping[$state]);
                                                    }
                                                }
                                                
                                                // Fallback: return empty array if state not found
                                                return [];
                                            })
                                            ->required()
                                            ->searchable()
                                            ->reactive()
                                            ->live()
                                            ->suffixIcon(fn ($state) => filled($state) ? 'heroicon-o-check-circle' : 'heroicon-o-x-circle')
                                            ->suffixIconColor(fn ($state) => filled($state) ? 'success' : 'gray')
                                            ->disabled(fn (callable $get) => !filled($get('wizard.hostel.address.state')) || $this->isCompleted())
                                            ->placeholder(fn (callable $get) => filled($get('wizard.hostel.address.state')) ? 'Select city' : 'Select state first'),
                                        TextInput::make('wizard.hostel.address.pincode')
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
                                    CheckboxList::make('wizard.hostel_config.amenities')
                                        ->label('Select Amenities')
                                        ->options(function () {
                                            // Load amenities from database if available, otherwise use defaults
                                            try {
                                                $amenities = \App\Models\Amenity::all()->pluck('label', 'key')->toArray();
                                                if (!empty($amenities)) {
                                                    return $amenities;
                                                }
                                            } catch (\Exception $e) {
                                                // Fallback to defaults if table doesn't exist or is empty
                                            }
                                            
                                            // Default amenities
                                            return [
                                                'wifi' => 'WiFi',
                                                'gym' => 'Gym',
                                                'laundry' => 'Laundry',
                                                'ac' => 'Air Conditioning',
                                                'mess' => 'Mess/Canteen',
                                                'study_room' => 'Study Room',
                                                'common_room' => 'Common Room',
                                                'security' => '24/7 Security',
                                            ];
                                        })
                                        ->columns(2)
                                        ->gridDirection('row')
                                        ->helperText('Select all amenities available in this hostel')
                                        ->live()
                                        ->reactive()
                                        ->default([])
                                        ->disabled($this->isCompleted()),
                                ]),
                            Section::make('Modules/Packages Selection')
                                ->schema([
                                    CheckboxList::make('wizard.hostel_config.modules')
                                        ->label('Select Modules/Packages')
                                        ->options([
                                            'attendance_module' => 'Attendance Module',
                                            'gate_module' => 'Gate Management',
                                            'laundry_module' => 'Laundry Management',
                                            'sports_module' => 'Sports Management',
                                            'payments_module' => 'Payments Module',
                                            'notices_module' => 'Notices Module',
                                        ])
                                        ->columns(2)
                                        ->helperText('Select all modules to enable for this hostel')
                                        ->live()
                                        ->reactive()
                                        ->default([])
                                        ->disabled($this->isCompleted()),
                                ]),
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
                                        ->live()
                                        ->content(function () {
                                            $floors = $this->wizard['hostel_config']['floors'] ?? [];
                                            $totalRooms = collect($floors)->sum('rooms');
                                            $amenities = $this->wizard['hostel_config']['amenities'] ?? [];
                                            $modules = $this->wizard['hostel_config']['modules'] ?? [];
                                            $staff = $this->wizard['staff'] ?? [];
                                            
                                            // Get actual amenity names from database if available
                                            $amenityNames = [];
                                            if (!empty($amenities)) {
                                                try {
                                                    $amenityModels = \App\Models\Amenity::whereIn('key', $amenities)->get();
                                                    if ($amenityModels->isNotEmpty()) {
                                                        $amenityNames = $amenityModels->pluck('label', 'key')->toArray();
                                                    }
                                                } catch (\Exception $e) {
                                                    // Fallback to default map
                                                }
                                                
                                                // Fallback to default map if database lookup failed
                                                if (empty($amenityNames)) {
                                                    $amenityMap = [
                                                        'wifi' => 'WiFi',
                                                        'gym' => 'Gym',
                                                        'laundry' => 'Laundry',
                                                        'ac' => 'Air Conditioning',
                                                        'mess' => 'Mess/Canteen',
                                                        'study_room' => 'Study Room',
                                                        'common_room' => 'Common Room',
                                                        'security' => '24/7 Security',
                                                    ];
                                                    $amenityNames = array_map(fn($key) => $amenityMap[$key] ?? $key, $amenities);
                                                }
                                            }
                                            
                                            // Get actual module names
                                            $moduleNames = [];
                                            if (!empty($modules)) {
                                                $moduleMap = [
                                                    'attendance_module' => 'Attendance Module',
                                                    'gate_module' => 'Gate Management',
                                                    'laundry_module' => 'Laundry Management',
                                                    'sports_module' => 'Sports Management',
                                                    'payments_module' => 'Payments Module',
                                                    'notices_module' => 'Notices Module',
                                                ];
                                                $moduleNames = array_map(fn($key) => $moduleMap[$key] ?? $key, $modules);
                                            }
                                            
                                            $floorsList = collect($floors)->map(function ($floor) {
                                                return "Floor {$floor['number']}: {$floor['rooms']} {$floor['room_type']} rooms";
                                            })->implode('<br>');
                                            
                                            $amenitiesList = !empty($amenityNames) 
                                                ? implode(', ', $amenityNames) 
                                                : '<span class="text-gray-400">None selected</span>';
                                            
                                            $modulesList = !empty($moduleNames) 
                                                ? implode(', ', $moduleNames) 
                                                : '<span class="text-gray-400">None selected</span>';
                                            
                                            return new HtmlString("
                                                <div class='space-y-4 text-sm bg-gray-50 p-4 rounded-lg border border-gray-200'>
                                                    <div>
                                                        <p class='font-semibold text-gray-700 mb-2'>📊 Resources</p>
                                                        <div class='space-y-1 text-gray-600'>
                                                            <p>• <strong>Floors:</strong> " . count($floors) . "</p>
                                                            <p>• <strong>Total Rooms:</strong> {$totalRooms}</p>
                                                            <p>• <strong>Amenities Selected:</strong> " . count($amenities) . " - {$amenitiesList}</p>
                                                            <p>• <strong>Modules Enabled:</strong> " . count($modules) . " - {$modulesList}</p>
                                                            <p>• <strong>Staff Members:</strong> " . count($staff) . "</p>
                                                        </div>
                                                    </div>
                                                    
                                                    <div class='border-t border-gray-300 pt-3'>
                                                        <p class='font-semibold text-gray-700 mb-2'>🏢 Floor Configuration</p>
                                                        <div class='text-gray-600 text-xs space-y-1'>
                                                            " . ($floorsList ?: '<span class="text-gray-400">No floors configured</span>') . "
                                                        </div>
                                                    </div>
                                                </div>
                                            ");
                                        }),
                                ]),
                        ]),
                ])
                ->skippable(true)  // Allow users to skip steps and save partial data
                ->live(),  // Make form reactive for live summary updates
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
            $this->wizardRecord->forceFill([
                'payload' => ['wizard' => $this->wizard]
            ])->save();
            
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

        // Validate all required fields before provisioning
        $this->persistPayload($ready, skipValidation: false);

        $wizard = $service->provision($this->wizardRecord);
        $this->wizardRecord = $wizard;
        $this->refreshWizardState();

        // Reset wizard for next tenant
        $this->resetWizard();
        
        Notification::make()
            ->title('Tenant provisioned successfully')
            ->body('The tenant, campus, hostel, rooms, and staff accounts have been created. You can now start onboarding a new tenant.')
            ->success()
            ->duration(7000)
            ->send();
    }
    
    /**
     * Reset wizard form for next tenant
     */
    private function resetWizard(): void
    {
        // Create new wizard record for next tenant
        $this->wizardRecord = app(OnboardingWizardService::class)->start();
        $this->wizard = [];
        $this->refreshWizardState();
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
            // College & Campus
            'wizard.tenant.name' => ['required', 'string', 'max:120'],
            'wizard.tenant.subdomain' => ['required', 'string', 'regex:/^[a-z0-9][a-z0-9-]*[a-z0-9]$/', 'max:63'],
            'wizard.tenant.rector_name' => ['required', 'string', 'max:120'],
            'wizard.tenant.rector_phone' => ['required', 'regex:/^[6-9]\d{9}$/'],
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

        // Only validate when explicitly required (e.g., before provisioning)
        // Skip validation for partial saves to allow incomplete data
        if (!$skipValidation) {
            $this->validatePayload($payload);
        }

        $this->wizardRecord->forceFill(['payload' => $payload])->save();

        $checks = $ready->evaluate($this->wizardRecord->refresh());
        $this->wizardRecord->forceFill(['ready_checks' => $checks])->save();

        $this->refreshWizardState();
    }

    private function refreshWizardState(): void
    {
        $this->wizardRecord = $this->wizardRecord?->fresh();

        $payload = $this->wizardRecord->payload ?? [];
        
        // Extract the 'wizard' key from payload to match statePath
        $this->wizard = $payload['wizard'] ?? $payload;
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
