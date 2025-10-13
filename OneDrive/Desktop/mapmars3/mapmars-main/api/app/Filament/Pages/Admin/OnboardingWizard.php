<?php

namespace App\Filament\Pages\Admin;

use App\Models\OnboardingWizard as WizardModel;
use App\Services\Onboarding\OnboardingWizardService;
use App\Services\Onboarding\ReadyCheckService;
use Filament\Actions;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Validator;

class OnboardingWizard extends Page
{
    use AuthorizesRequests;

    protected static ?string $navigationIcon = 'heroicon-o-rocket-launch';

    protected static string $view = 'filament.pages.admin.onboarding-wizard';

    protected static ?string $navigationGroup = 'Onboarding';

    protected static ?int $navigationSort = 1;

    protected static ?string $navigationLabel = 'Onboarding Wizard';

    public ?WizardModel $wizardRecord = null;

    public array $tenant = [];

    public array $campus = [];

    public array $hostel = [];

    public array $staff = [];

    public static function shouldRegisterNavigation(): bool
    {
        return auth()->user()?->can('viewAny', WizardModel::class) ?? false;
    }

    public function mount(OnboardingWizardService $service): void
    {
        $this->authorize('viewAny', WizardModel::class);

        $this->wizardRecord = WizardModel::query()->latest()->first() ?? $service->start();

        $this->refreshWizardState();
    }

    protected function getForms(): array
    {
        return [
            'tenantForm' => $this->makeTenantForm(),
            'campusForm' => $this->makeCampusForm(),
            'hostelForm' => $this->makeHostelForm(),
            'staffForm' => $this->makeStaffForm(),
        ];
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
                ->label('Provision Tenant')
                ->color('success')
                ->requiresConfirmation()
                ->disabled(fn (): bool => $this->isCompleted() || ! $this->hasProvisionPayload())
                ->action(fn (OnboardingWizardService $service, ReadyCheckService $ready) => $this->provision($service, $ready))
                ->visible(fn (): bool => $this->wizardRecord?->status !== 'completed'),
        ];
    }

    protected function makeTenantForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('🏫 Basic Details')
                    ->schema([
                        TextInput::make('tenant.name')
                            ->label('College Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(120),
                        TextInput::make('tenant.code')
                            ->label('College Code')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(16)
                            ->helperText('Auto-generated if left empty'),
                        \Filament\Forms\Components\FileUpload::make('tenant.logo')
                            ->label('College Logo')
                            ->image()
                            ->directory('tenant-logos')
                            ->disabled($this->isCompleted()),
                        TextInput::make('tenant.rector_name')
                            ->label('Rector Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('tenant.rector_phone')
                            ->label('Rector Phone Number')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->tel()
                            ->maxLength(15),
                    ]),
                Section::make('📍 Address Information')
                    ->schema([
                        TextInput::make('tenant.address.line1')
                            ->label('Street Address / Building Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(255),
                        TextInput::make('tenant.address.line2')
                            ->label('Apartment / Suite (optional)')
                            ->disabled($this->isCompleted())
                            ->maxLength(255),
                        TextInput::make('tenant.address.city')
                            ->label('City')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('tenant.address.state')
                            ->label('State')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('tenant.address.pincode')
                            ->label('Pincode')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->length(6),
                        TextInput::make('tenant.address.country')
                            ->label('Country')
                            ->default('India')
                            ->disabled()
                            ->maxLength(100),
                        TextInput::make('tenant.latitude')
                            ->label('Latitude Coordinate')
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->minValue(-90)
                            ->maxValue(90)
                            ->step(0.000001)
                            ->helperText('Latitude (-90 to 90)'),
                        TextInput::make('tenant.longitude')
                            ->label('Longitude Coordinate')
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->minValue(-180)
                            ->maxValue(180)
                            ->step(0.000001)
                            ->helperText('Longitude (-180 to 180)'),
                    ]),
                Section::make('📞 Contact Information')
                    ->schema([
                        TextInput::make('tenant.contact_person_name')
                            ->label('Contact Person Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('tenant.contact_mobile')
                            ->label('Mobile Number')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->tel()
                            ->maxLength(15),
                        TextInput::make('tenant.contact_email')
                            ->label('Email Address')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->email()
                            ->maxLength(255),
                    ]),
            ])
            ->statePath('tenant');
    }

    protected function makeCampusForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('🏛️ Campus Basic Details')
                    ->schema([
                        TextInput::make('campus.name')
                            ->label('Campus Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(120),
                        TextInput::make('campus.code')
                            ->label('Campus Code')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(16)
                            ->helperText('Auto-generated if left empty'),
                        \Filament\Forms\Components\FileUpload::make('campus.logo')
                            ->label('Campus Logo')
                            ->image()
                            ->directory('campus-logos')
                            ->disabled($this->isCompleted()),
                    ]),
                Section::make('👨‍💼 Rector Information')
                    ->schema([
                        TextInput::make('campus.rector_name')
                            ->label('Rector Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('campus.rector_phone')
                            ->label('Rector Phone Number')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->tel()
                            ->maxLength(15),
                    ]),
                Section::make('📍 Campus Address')
                    ->schema([
                        TextInput::make('campus.address.line1')
                            ->label('Street Address / Building Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(255),
                        TextInput::make('campus.address.line2')
                            ->label('Apartment / Suite (optional)')
                            ->disabled($this->isCompleted())
                            ->maxLength(255),
                        TextInput::make('campus.address.city')
                            ->label('City')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('campus.address.state')
                            ->label('State')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('campus.address.pincode')
                            ->label('Pincode')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->length(6),
                        TextInput::make('campus.address.country')
                            ->label('Country')
                            ->default('India')
                            ->disabled()
                            ->maxLength(100),
                        TextInput::make('campus.latitude')
                            ->label('Latitude Coordinate')
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->minValue(-90)
                            ->maxValue(90)
                            ->step(0.000001)
                            ->helperText('Latitude (-90 to 90)'),
                        TextInput::make('campus.longitude')
                            ->label('Longitude Coordinate')
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->minValue(-180)
                            ->maxValue(180)
                            ->step(0.000001)
                            ->helperText('Longitude (-180 to 180)'),
                    ]),
                Section::make('📞 Campus Contact Information')
                    ->schema([
                        TextInput::make('campus.contact_person_name')
                            ->label('Contact Person Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('campus.contact_mobile')
                            ->label('Mobile Number')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->tel()
                            ->maxLength(15),
                        TextInput::make('campus.contact_email')
                            ->label('Email Address')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->email()
                            ->maxLength(255),
                    ]),
            ])
            ->statePath('campus');
    }

    protected function makeHostelForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('🏢 Hostel Basic Information')
                    ->schema([
                        TextInput::make('hostel.name')
                            ->label('Hostel Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(120),
                        TextInput::make('hostel.code')
                            ->label('Hostel Code')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(16)
                            ->helperText('Auto-generated if left empty'),
                        Select::make('hostel.gender_mode')
                            ->label('Hostel Type')
                            ->options([
                                'Male' => 'Boys',
                                'Female' => 'Girls',
                                'Coed' => 'Mixed',
                            ])
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('hostel.location')
                            ->label('Hostel Location')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(255)
                            ->helperText('e.g., North Campus Block A'),
                    ]),
                Section::make('🏠 Hostel Address')
                    ->schema([
                        TextInput::make('hostel.address.line1')
                            ->label('Street Address / Building Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(255),
                        TextInput::make('hostel.address.line2')
                            ->label('Apartment / Suite (optional)')
                            ->disabled($this->isCompleted())
                            ->maxLength(255),
                        TextInput::make('hostel.address.city')
                            ->label('City')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('hostel.address.state')
                            ->label('State')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('hostel.address.pincode')
                            ->label('Pincode')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->length(6),
                    ]),
                Section::make('🏗️ Hostel Configuration')
                    ->schema([
                        TextInput::make('hostel.number_of_floors')
                            ->label('Number of Floors')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->minValue(1)
                            ->maxValue(20),
                        TextInput::make('hostel.rooms_per_floor')
                            ->label('Number of Rooms per Floor')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->minValue(1)
                            ->maxValue(50),
                        Select::make('hostel.room_types')
                            ->label('Room Type Configuration')
                            ->multiple()
                            ->options([
                                'single' => 'Single',
                                'double' => 'Double',
                                'suite' => 'Suite',
                                'dormitory' => 'Dormitory',
                            ])
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('hostel.total_rooms')
                            ->label('Total Number of Rooms')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->minValue(1)
                            ->helperText('Auto-calculated based on floors and rooms per floor'),
                    ]),
                Section::make('✨ Amenities Selection')
                    ->schema([
                        \Filament\Forms\Components\CheckboxList::make('hostel.amenities')
                            ->label('Select Amenities')
                            ->options([
                                'wifi' => 'WiFi',
                                'gym' => 'Gym',
                                'laundry' => 'Laundry',
                                'ac' => 'Air Conditioning',
                                'mess' => 'Mess/Cafeteria',
                                'study_room' => 'Study Room',
                                'common_room' => 'Common Room',
                                'security' => '24/7 Security',
                                'parking' => 'Parking',
                                'garden' => 'Garden/Terrace',
                            ])
                            ->columns(3)
                            ->disabled($this->isCompleted()),
                    ]),
                Section::make('📦 Modules / Packages Selection')
                    ->schema([
                        \Filament\Forms\Components\CheckboxList::make('hostel.modules')
                            ->label('Select Modules')
                            ->options([
                                'laundry_management' => 'Laundry Management',
                                'fee_management' => 'Fee Management',
                                'attendance' => 'Attendance Tracking',
                                'gate_security' => 'Gate Security',
                                'visitor_management' => 'Visitor Management',
                                'room_allocation' => 'Room Allocation',
                                'maintenance' => 'Maintenance Requests',
                                'sports' => 'Sports Facilities',
                                'events' => 'Events Management',
                                'reports' => 'Reports & Analytics',
                            ])
                            ->columns(2)
                            ->disabled($this->isCompleted()),
                    ]),
            ])
            ->statePath('hostel');
    }

    protected function makeStaffForm(): Form
    {
        return Form::make($this)
            ->schema([
                Section::make('👨‍💼 Staff Addition')
                    ->schema([
                        TextInput::make('staff.full_name')
                            ->label('Full Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        \Filament\Forms\Components\FileUpload::make('staff.profile_photo')
                            ->label('Profile Photo')
                            ->image()
                            ->directory('staff-photos')
                            ->disabled($this->isCompleted()),
                        Select::make('staff.gender')
                            ->label('Gender')
                            ->options([
                                'Male' => 'Male',
                                'Female' => 'Female',
                                'Other' => 'Other',
                            ])
                            ->required()
                            ->disabled($this->isCompleted()),
                        DatePicker::make('staff.date_of_birth')
                            ->label('Date of Birth')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxDate(now()->subYears(18))
                            ->helperText('Format: dd-mm-yyyy'),
                        TextInput::make('staff.mobile_number')
                            ->label('Mobile Number')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->tel()
                            ->maxLength(15)
                            ->helperText('10-digit mobile number'),
                        Select::make('staff.id_type')
                            ->label('ID Type')
                            ->options([
                                'PAN' => 'PAN Card',
                                'Aadhaar' => 'Aadhaar Card',
                                'Staff ID' => 'Staff ID',
                                'Passport' => 'Passport',
                                'Driving License' => 'Driving License',
                            ])
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('staff.id_number')
                            ->label('ID Number')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(50),
                    ]),
                Section::make('🏠 Address Information')
                    ->schema([
                        TextInput::make('staff.address.line1')
                            ->label('Street Address / Building Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(255),
                        TextInput::make('staff.address.line2')
                            ->label('Apartment / Suite (optional)')
                            ->disabled($this->isCompleted())
                            ->maxLength(255),
                        TextInput::make('staff.address.city')
                            ->label('City')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('staff.address.state')
                            ->label('State')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('staff.address.pincode')
                            ->label('Pincode')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->numeric()
                            ->length(6),
                    ]),
                Section::make('🏢 Role Assignment')
                    ->schema([
                        Select::make('staff.role')
                            ->label('Role')
                            ->options([
                                'Rector' => 'Rector',
                                'Campus Manager' => 'Campus Manager',
                                'Warden' => 'Warden',
                                'HK Supervisor' => 'Housekeeping Supervisor',
                                'RM Supervisor' => 'Room Maintenance Supervisor',
                                'Guard' => 'Security Guard',
                                'Laundry Manager' => 'Laundry Manager',
                                'Sports Manager' => 'Sports Manager',
                            ])
                            ->required()
                            ->disabled($this->isCompleted())
                            ->live()
                            ->afterStateUpdated(function ($state, callable $set) {
                                if ($state === 'Rector') {
                                    $set('staff.hostel_id', null);
                                    $set('staff.location', 'Main Campus');
                                }
                            }),
                        Select::make('staff.campus_id')
                            ->label('Campus')
                            ->relationship('campus', 'name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->live()
                            ->afterStateUpdated(function ($state, callable $set) {
                                $set('staff.hostel_id', null);
                            })
                            ->preload(),
                        Select::make('staff.hostel_id')
                            ->label('Hostel')
                            ->relationship('hostel', 'name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->preload()
                            ->visible(fn (callable $get) => $get('staff.role') !== 'Rector'),
                        TextInput::make('staff.location')
                            ->label('Location')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(255)
                            ->helperText('e.g., Ground Floor, First Floor, Security Gate, etc.'),
                    ]),
                Section::make('🔐 Access Information')
                    ->schema([
                        TextInput::make('staff.username')
                            ->label('Username for Login')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(50)
                            ->unique(ignoreRecord: true),
                        TextInput::make('staff.password')
                            ->label('Password')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->password()
                            ->minLength(8)
                            ->helperText('Minimum 8 characters'),
                        TextInput::make('staff.password_confirmation')
                            ->label('Confirm Password')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->password()
                            ->same('staff.password'),
                        Select::make('staff.account_status')
                            ->label('Account Status')
                            ->options([
                                'active' => 'Active',
                                'inactive' => 'Inactive',
                            ])
                            ->default('active')
                            ->required()
                            ->disabled($this->isCompleted()),
                        TextInput::make('staff.date_of_joining')
                            ->label('Date of Joining')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->date()
                            ->maxDate(now())
                            ->helperText('Format: dd-mm-yyyy'),
                    ]),
                Section::make('🚨 Emergency Contact')
                    ->schema([
                        TextInput::make('staff.emergency_contact_name')
                            ->label('Emergency Contact Name')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->maxLength(100),
                        TextInput::make('staff.emergency_contact_number')
                            ->label('Emergency Contact Number')
                            ->required()
                            ->disabled($this->isCompleted())
                            ->tel()
                            ->maxLength(15),
                    ]),
                Section::make('📝 Additional Information')
                    ->schema([
                        \Filament\Forms\Components\Textarea::make('staff.remarks')
                            ->label('Remarks / Notes')
                            ->disabled($this->isCompleted())
                            ->maxLength(1000)
                            ->helperText('Additional notes about the staff member'),
                    ]),
            ])
            ->statePath('staff');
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
            // Tenant validation
            'tenant.name' => ['required', 'string', 'max:120'],
            'tenant.code' => ['required', 'string', 'max:16'],
            'tenant.rector_name' => ['required', 'string', 'max:100'],
            'tenant.rector_phone' => ['required', 'string', 'max:15'],
            'tenant.address.line1' => ['required', 'string', 'max:255'],
            'tenant.address.city' => ['required', 'string', 'max:100'],
            'tenant.address.state' => ['required', 'string', 'max:100'],
            'tenant.address.pincode' => ['required', 'numeric', 'digits:6'],
            'tenant.latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'tenant.longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'tenant.contact_person_name' => ['required', 'string', 'max:100'],
            'tenant.contact_mobile' => ['required', 'string', 'max:15'],
            'tenant.contact_email' => ['required', 'email', 'max:255'],

            // Campus validation
            'campus.name' => ['required', 'string', 'max:120'],
            'campus.code' => ['required', 'string', 'max:16'],
            'campus.rector_name' => ['required', 'string', 'max:100'],
            'campus.rector_phone' => ['required', 'string', 'max:15'],
            'campus.address.line1' => ['required', 'string', 'max:255'],
            'campus.address.city' => ['required', 'string', 'max:100'],
            'campus.address.state' => ['required', 'string', 'max:100'],
            'campus.address.pincode' => ['required', 'numeric', 'digits:6'],
            'campus.latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'campus.longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'campus.contact_person_name' => ['required', 'string', 'max:100'],
            'campus.contact_mobile' => ['required', 'string', 'max:15'],
            'campus.contact_email' => ['required', 'email', 'max:255'],

            // Hostel validation
            'hostel.name' => ['required', 'string', 'max:120'],
            'hostel.code' => ['required', 'string', 'max:16'],
            'hostel.gender_mode' => ['required', 'in:Male,Female,Coed'],
            'hostel.location' => ['required', 'string', 'max:255'],
            'hostel.address.line1' => ['required', 'string', 'max:255'],
            'hostel.address.city' => ['required', 'string', 'max:100'],
            'hostel.address.state' => ['required', 'string', 'max:100'],
            'hostel.address.pincode' => ['required', 'numeric', 'digits:6'],
            'hostel.number_of_floors' => ['required', 'numeric', 'min:1', 'max:20'],
            'hostel.rooms_per_floor' => ['required', 'numeric', 'min:1', 'max:50'],
            'hostel.room_types' => ['required', 'array', 'min:1'],
            'hostel.total_rooms' => ['required', 'numeric', 'min:1'],
            'hostel.amenities' => ['nullable', 'array'],
            'hostel.modules' => ['nullable', 'array'],

            // Staff validation
            'staff.full_name' => ['required', 'string', 'max:100'],
            'staff.gender' => ['required', 'in:Male,Female,Other'],
            'staff.date_of_birth' => ['required', 'date', 'before:today', 'after:1900-01-01'],
            'staff.mobile_number' => ['required', 'string', 'max:15'],
            'staff.id_type' => ['required', 'string'],
            'staff.id_number' => ['required', 'string', 'max:50'],
            'staff.address.line1' => ['required', 'string', 'max:255'],
            'staff.address.city' => ['required', 'string', 'max:100'],
            'staff.address.state' => ['required', 'string', 'max:100'],
            'staff.address.pincode' => ['required', 'numeric', 'digits:6'],
            'staff.role' => ['required', 'string'],
            'staff.campus_id' => ['required', 'exists:campuses,id'],
            'staff.hostel_id' => ['nullable', 'exists:hostels,id'],
            'staff.location' => ['required', 'string', 'max:255'],
            'staff.username' => ['required', 'string', 'max:50', 'unique:users,username'],
            'staff.password' => ['required', 'string', 'min:8'],
            'staff.account_status' => ['required', 'in:active,inactive'],
            'staff.date_of_joining' => ['required', 'date', 'before_or_equal:today'],
            'staff.emergency_contact_name' => ['required', 'string', 'max:100'],
            'staff.emergency_contact_number' => ['required', 'string', 'max:15'],
            'staff.remarks' => ['nullable', 'string', 'max:1000'],
        ])->validate();
    }

    private function persistPayload(ReadyCheckService $ready): void
    {
        // Auto-generate codes if not provided
        if (empty($this->tenant['code']) && !empty($this->tenant['name'])) {
            $this->tenant['code'] = $this->generateAutoCode('tenant', $this->tenant['name']);
        }

        if (empty($this->campus['code']) && !empty($this->campus['name'])) {
            $this->campus['code'] = $this->generateAutoCode('campus', $this->campus['name']);
        }

        if (empty($this->hostel['code']) && !empty($this->hostel['name'])) {
            $this->hostel['code'] = $this->generateAutoCode('hostel', $this->hostel['name']);
        }

        $payload = [
            'tenant' => $this->tenant,
            'campus' => $this->campus,
            'hostel' => $this->hostel,
            'staff' => $this->staff,
        ];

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

        $this->tenant = $payload['tenant'] ?? [];
        $this->campus = $payload['campus'] ?? [];
        $this->hostel = $payload['hostel'] ?? [];
        $this->staff = $payload['staff'] ?? [];
    }

    private function hasProvisionPayload(): bool
    {
        return collect([
            // Tenant fields
            Arr::get($this->tenant, 'name'),
            Arr::get($this->tenant, 'code'),
            Arr::get($this->tenant, 'rector_name'),
            Arr::get($this->tenant, 'rector_phone'),
            Arr::get($this->tenant, 'address.line1'),
            Arr::get($this->tenant, 'address.city'),
            Arr::get($this->tenant, 'address.state'),
            Arr::get($this->tenant, 'address.pincode'),
            Arr::get($this->tenant, 'contact_person_name'),
            Arr::get($this->tenant, 'contact_mobile'),
            Arr::get($this->tenant, 'contact_email'),

            // Campus fields
            Arr::get($this->campus, 'name'),
            Arr::get($this->campus, 'code'),
            Arr::get($this->campus, 'rector_name'),
            Arr::get($this->campus, 'rector_phone'),
            Arr::get($this->campus, 'address.line1'),
            Arr::get($this->campus, 'address.city'),
            Arr::get($this->campus, 'address.state'),
            Arr::get($this->campus, 'address.pincode'),
            Arr::get($this->campus, 'contact_person_name'),
            Arr::get($this->campus, 'contact_mobile'),
            Arr::get($this->campus, 'contact_email'),

            // Hostel fields
            Arr::get($this->hostel, 'name'),
            Arr::get($this->hostel, 'code'),
            Arr::get($this->hostel, 'gender_mode'),
            Arr::get($this->hostel, 'location'),
            Arr::get($this->hostel, 'address.line1'),
            Arr::get($this->hostel, 'address.city'),
            Arr::get($this->hostel, 'address.state'),
            Arr::get($this->hostel, 'address.pincode'),
            Arr::get($this->hostel, 'number_of_floors'),
            Arr::get($this->hostel, 'rooms_per_floor'),
            Arr::get($this->hostel, 'room_types'),
            Arr::get($this->hostel, 'total_rooms'),

            // Staff fields
            Arr::get($this->staff, 'full_name'),
            Arr::get($this->staff, 'gender'),
            Arr::get($this->staff, 'date_of_birth'),
            Arr::get($this->staff, 'mobile_number'),
            Arr::get($this->staff, 'id_type'),
            Arr::get($this->staff, 'id_number'),
            Arr::get($this->staff, 'address.line1'),
            Arr::get($this->staff, 'address.city'),
            Arr::get($this->staff, 'address.state'),
            Arr::get($this->staff, 'address.pincode'),
            Arr::get($this->staff, 'role'),
            Arr::get($this->staff, 'campus_id'),
            Arr::get($this->staff, 'location'),
            Arr::get($this->staff, 'username'),
            Arr::get($this->staff, 'password'),
            Arr::get($this->staff, 'account_status'),
            Arr::get($this->staff, 'date_of_joining'),
            Arr::get($this->staff, 'emergency_contact_name'),
            Arr::get($this->staff, 'emergency_contact_number'),
        ])->every(fn ($value) => filled($value));
    }

    private function isCompleted(): bool
    {
        return $this->wizardRecord?->status === 'completed';
    }

    private function generateAutoCode(string $type, string $name): string
    {
        // Generate a unique code based on type and name
        $prefix = match ($type) {
            'tenant' => 'T',
            'campus' => 'C',
            'hostel' => 'H',
            default => 'X'
        };

        // Create a base code from the first 3 letters of the name (uppercase)
        $nameCode = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $name), 0, 3));

        // Add a timestamp-based suffix for uniqueness
        $timestamp = substr(time(), -4);

        // Generate a random 2-digit number for additional uniqueness
        $random = str_pad(rand(1, 99), 2, '0', STR_PAD_LEFT);

        return $prefix . $nameCode . $timestamp . $random;
    }
}
