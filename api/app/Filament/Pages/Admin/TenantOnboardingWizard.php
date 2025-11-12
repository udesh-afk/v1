<?php

namespace App\Filament\Pages\Admin;


use App\Models\Hostel;
use App\Models\Campus;
use App\Models\Room;
use App\Models\RoomBed;
use App\Models\Tenant;
use App\Models\User;
use App\Services\Onboarding\PreflightService;
use App\Services\StaffAssignmentService;
use App\Events\TenantActivated;
use Filament\Forms;
use Filament\Forms\Components\Wizard;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TimePicker;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Checkbox;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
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

    protected PreflightService $preflightService;
    protected StaffAssignmentService $staffAssignmentService;

    public function mount(PreflightService $preflightService, StaffAssignmentService $staffAssignmentService): void
    {
        $this->preflightService = $preflightService;
        $this->staffAssignmentService = $staffAssignmentService;
        $this->data = [
            'tenant_info' => [],
            'hostels' => [],
            'staff' => [],
            'contacts' => [],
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
                Wizard::make([
                    // Step 1: Tenant Information
                    Wizard\Step::make('tenant_info')
                        ->label('Tenant Information')
                        ->description('Create the tenant and its single campus')
                        ->icon('heroicon-o-building-office')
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
                                    FileUpload::make('data.tenant_info.logo')
                                        ->label('Logo (Optional)')
                                        ->image()
                                        ->maxSize(1024)
                                        ->helperText('PNG/JPG, ≤ 1MB')
                                        ->disk('public')
                                        ->directory('logos'),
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
                        ->afterValidation(function () {
                            // Create tenant draft after Step 1 validation
                            if (!$this->tenant && filled($this->data['tenant_info']['code'])) {
                                $this->createTenantDraft();
                            }
                        }),

                    // Step 2: Hostel Details & Configuration
                    Wizard\Step::make('hostels')
                        ->label('Hostel Configuration')
                        ->description('Add and configure one or more hostels')
                        ->icon('heroicon-o-home')
                        ->schema([
                            Repeater::make('data.hostels')
                                ->label('Hostels')
                                ->schema([
                                    TextInput::make('name')
                                        ->label('Hostel Name')
                                        ->required()
                                        ->placeholder('Boys\' Hostel 1'),
                                    TextInput::make('code')
                                        ->label('Hostel Code')
                                        ->required()
                                        ->regex('/^[A-Z0-9-]{2,20}$/')
                                        ->placeholder('MAP-H1')
                                        ->rule(fn (callable $get) => Rule::unique('hostels', 'code')->ignore($get('id'))),
                                    Select::make('gender')
                                        ->label('Gender')
                                        ->required()
                                        ->options([
                                            'boys' => 'Boys',
                                            'girls' => 'Girls',
                                            'co-ed' => 'Co-Ed',
                                        ]),
                                    TextInput::make('address')
                                        ->label('Address')
                                        ->maxLength(255),
                                    TimePicker::make('curfew_time')
                                        ->label('Daily Curfew Time')
                                        ->required()
                                        ->seconds(false)
                                        ->helperText('Campus Manager can adjust later'),
                                    TextInput::make('floors')
                                        ->label('Number of Floors')
                                        ->required()
                                        ->numeric()
                                        ->minValue(1)
                                        ->maxValue(40),
                                    Repeater::make('room_types')
                                        ->label('Room Types & Quantities')
                                        ->schema([
                                            Select::make('type')
                                                ->label('Room Type')
                                                ->required()
                                                ->options([
                                                    'single' => 'Single',
                                                    'twin' => 'Twin',
                                                    'triple' => 'Triple',
                                                ]),
                                            TextInput::make('quantity')
                                                ->label('Quantity')
                                                ->required()
                                                ->numeric()
                                                ->minValue(0),
                                        ])
                                        ->defaultItems(1)
                                        ->minItems(1),
                                    Placeholder::make('rooms_status')
                                        ->label('Rooms Status')
                                        ->content(fn ($record) => $this->getRoomsStatus($record)),
                                ])
                                ->defaultItems(1)
                                ->minItems(1)
                                ->addActionLabel('Add Hostel')
                                ->reorderable(false)
                                ->afterStateUpdated(function ($state) {
                                    // Auto-save hostels
                                    if ($this->tenant) {
                                        $this->saveHostels($state);
                                    }
                                }),
                        ]),

                    // Step 3: Assign Staff (8 roles)
                    Wizard\Step::make('staff')
                        ->label('Assign Staff')
                        ->description('Assign exactly one user per role per hostel')
                        ->icon('heroicon-o-users')
                        ->schema([
                            Section::make('Campus Manager (Tenant-wide)')
                                ->description('Campus Manager spans all hostels under the tenant')
                                ->schema([
                                    Select::make('data.staff.campus_manager_id')
                                        ->label('Campus Manager')
                                        ->required()
                                        ->searchable()
                                        ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'Campus Manager'))
                                            ->pluck('name', 'id'))
                                        ->afterStateUpdated(fn ($state) => $this->assignCampusManager($state)),
                                    Placeholder::make('create_staff_link')
                                        ->label('')
                                        ->content(new \Illuminate\Support\HtmlString(
                                            '<a href="' . route('filament.admin.resources.staff-users.index') . '" target="_blank" class="text-primary-600 hover:underline">Create Staff</a> | ' .
                                            '<button type="button" onclick="window.location.reload()" class="text-primary-600 hover:underline">Refresh List</button>'
                                        )),
                                ]),
                            Section::make('Hostel Staff Assignments')
                                ->schema([
                                    Repeater::make('data.staff.hostel_assignments')
                                        ->label('Per-Hostel Assignments')
                                        ->schema([
                                            Select::make('hostel_id')
                                                ->label('Hostel')
                                                ->required()
                                                ->options(fn () => $this->tenant 
                                                    ? Hostel::where('tenant_id', $this->tenant->id)->pluck('name', 'id')
                                                    : []),
                                            Select::make('rector_id')
                                                ->label('Rector')
                                                ->required()
                                                ->searchable()
                                                ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'Rector'))
                                                    ->pluck('name', 'id')),
                                            Select::make('warden_id')
                                                ->label('Warden')
                                                ->required()
                                                ->searchable()
                                                ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'Warden'))
                                                    ->pluck('name', 'id')),
                                            Select::make('guard_id')
                                                ->label('Guard')
                                                ->required()
                                                ->searchable()
                                                ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'Guard'))
                                                    ->pluck('name', 'id')),
                                            Select::make('hk_supervisor_id')
                                                ->label('HK Supervisor')
                                                ->required()
                                                ->searchable()
                                                ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'HK Supervisor'))
                                                    ->pluck('name', 'id')),
                                            Select::make('rm_supervisor_id')
                                                ->label('RM Supervisor')
                                                ->required()
                                                ->searchable()
                                                ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'RM Supervisor'))
                                                    ->pluck('name', 'id')),
                                            Toggle::make('laundry_na')
                                                ->label('Laundry Manager: Not Applicable')
                                                ->default(false),
                                            Select::make('laundry_manager_id')
                                                ->label('Laundry Manager')
                                                ->searchable()
                                                ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'Laundry Manager'))
                                                    ->pluck('name', 'id'))
                                                ->visible(fn ($get) => !$get('../../laundry_na')),
                                            TextInput::make('laundry_na_reason')
                                                ->label('Reason (if N/A)')
                                                ->visible(fn ($get) => $get('../../laundry_na')),
                                            Toggle::make('sports_na')
                                                ->label('Sports Manager: Not Applicable')
                                                ->default(false),
                                            Select::make('sports_manager_id')
                                                ->label('Sports Manager')
                                                ->searchable()
                                                ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'Sports Manager'))
                                                    ->pluck('name', 'id'))
                                                ->visible(fn ($get) => !$get('../../sports_na')),
                                            TextInput::make('sports_na_reason')
                                                ->label('Reason (if N/A)')
                                                ->visible(fn ($get) => $get('../../sports_na')),
                                        ])
                                        ->defaultItems(0)
                                        ->minItems(0)
                                        ->afterStateUpdated(fn ($state) => $this->saveStaffAssignments($state)),
                                ]),
                        ]),

                    // Step 4: Assign College Representatives
                    Wizard\Step::make('contacts')
                        ->label('College Representatives')
                        ->description('Contacts receive OTP-based login instructions')
                        ->icon('heroicon-o-phone')
                        ->schema([
                            Section::make('Rector Contact')
                                ->schema([
                                    Placeholder::make('rector_info')
                                        ->label('Rector')
                                        ->content(function () {
                                            $rectorId = data_get($this->data, 'staff.hostel_assignments.0.rector_id');
                                            if ($rectorId) {
                                                $user = User::find($rectorId);
                                                return $user ? "Auto-filled from: {$user->name}" : 'Select Rector in Step 3 first';
                                            }
                                            return 'Select Rector in Step 3 first';
                                        }),
                                    TextInput::make('data.contacts.rector_phone')
                                        ->label('Phone (Required for OTP)')
                                        ->required()
                                        ->tel()
                                        ->regex('/^\+?[1-9]\d{1,14}$/')
                                        ->helperText('Rector user must have a phone number for OTP login')
                                        ->default(function () {
                                            $rectorId = data_get($this->data, 'staff.hostel_assignments.0.rector_id');
                                            return $rectorId ? User::find($rectorId)?->phone : null;
                                        }),
                                    TextInput::make('data.contacts.rector_email')
                                        ->label('Email (Optional)')
                                        ->email()
                                        ->default(function () {
                                            $rectorId = data_get($this->data, 'staff.hostel_assignments.0.rector_id');
                                            return $rectorId ? User::find($rectorId)?->email : null;
                                        }),
                                ]),
                            Section::make('College Management Contact')
                                ->schema([
                                    Select::make('data.contacts.college_mgmt_user_id')
                                        ->label('College Management User')
                                        ->required()
                                        ->searchable()
                                        ->options(fn () => User::whereHas('roles', fn ($q) => $q->where('name', 'College Management'))
                                            ->pluck('name', 'id'))
                                        ->afterStateUpdated(function ($state) {
                                            if ($state) {
                                                $user = User::find($state);
                                                if ($user) {
                                                    $this->data['contacts']['college_mgmt_phone'] = $user->phone;
                                                    $this->data['contacts']['college_mgmt_email'] = $user->email;
                                                }
                                            }
                                        }),
                                    TextInput::make('data.contacts.college_mgmt_phone')
                                        ->label('Phone (Required)')
                                        ->required()
                                        ->tel()
                                        ->regex('/^\+?[1-9]\d{1,14}$/'),
                                    TextInput::make('data.contacts.college_mgmt_email')
                                        ->label('Email (Optional)')
                                        ->email(),
                                ]),
                        ]),

                    // Step 5: Activation
                    Wizard\Step::make('activation')
                        ->label('Activation')
                        ->description('Review checks and activate tenant')
                        ->icon('heroicon-o-check-circle')
                        ->schema([
                            Section::make('Pre-flight Checklist')
                                ->schema([
                                    Placeholder::make('preflight_checks')
                                        ->label('Checks')
                                        ->content(fn () => $this->renderPreflightChecks()),
                                ]),
                            Checkbox::make('data.activation.confirmed')
                                ->label('I understand that structural hostel settings are locked and no new hostels can be added after activation.')
                                ->required(),
                        ]),
                ])
                ->submitAction(
                    Forms\Components\Actions\Action::make('activate')
                        ->label('Activate Tenant')
                        ->requiresConfirmation()
                        ->modalHeading('Activate Tenant')
                        ->modalDescription('This will activate the tenant and send OTP invitations to all assigned staff.')
                        ->action(fn () => $this->activate())
                )
                ->cancelAction(
                    Forms\Components\Actions\Action::make('save_draft')
                        ->label('Save Draft')
                        ->color('gray')
                        ->action(fn () => $this->saveDraft())
                ),
            ]);
    }

    protected function createTenantDraft(): void
    {
        try {
            $tenantInfo = $this->data['tenant_info'];
            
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
                ->title('Tenant draft created')
                ->success()
                ->send();

        } catch (\Exception $e) {
            Notification::make()
                ->title('Failed to create tenant')
                ->body($e->getMessage())
                ->danger()
                ->send();
            
            Log::error('Failed to create tenant draft', [
                'error' => $e->getMessage(),
            ]);
        }
    }

    protected function saveHostels(array $hostels): void
    {
        if (!$this->tenant) {
            return;
        }

        try {
            DB::transaction(function () use ($hostels) {
                $campus = Campus::where('tenant_id', $this->tenant->id)->first();
                if (! $campus) {
                    $tenantInfo = $this->data['tenant_info'] ?? [];
                    $campus = Campus::create([
                        'tenant_id' => $this->tenant->id,
                        'code' => $this->tenant->code . '-CAMPUS',
                        'name' => $tenantInfo['campus_name'] ?? ($tenantInfo['name'] ?? $this->tenant->name),
                        'address' => $this->normalizeCampusAddress($tenantInfo),
                    ]);
                }

                $processed = collect($hostels)
                    ->filter(fn ($hostelData) => !empty($hostelData['code']))
                    ->mapWithKeys(function ($hostelData) use ($campus) {
                        $floors = max(1, (int) ($hostelData['floors'] ?? 1));

                        $payload = [
                            'campus_id' => $campus->id,
                            'name' => $hostelData['name'] ?? null,
                            'gender_mode' => $hostelData['gender'] ?? null,
                            'curfew_time' => $hostelData['curfew_time'] ?? null,
                            'address' => $this->normalizeHostelAddress($hostelData),
                            'settings' => [
                                'floors' => $floors,
                                'room_types' => array_values($hostelData['room_types'] ?? []),
                            ],
                        ];

                        $hostel = Hostel::updateOrCreate(
                            [
                                'tenant_id' => $this->tenant->id,
                                'code' => $hostelData['code'],
                            ],
                            $payload
                        );

                        $this->syncRooms($hostel, array_merge($hostelData, ['floors' => $floors]));

                        return [
                            $hostel->code => array_merge($hostelData, [
                                'id' => $hostel->id,
                                'floors' => (string) $floors,
                                'room_types' => collect($hostelData['room_types'] ?? [])
                                    ->map(function ($roomType) {
                                        return [
                                            'type' => $roomType['type'] ?? null,
                                            'quantity' => (string) max(0, (int) ($roomType['quantity'] ?? 0)),
                                        ];
                                    })
                                    ->values()
                                    ->all(),
                            ]),
                        ];
                    })
                    ->filter();

                $submittedCodes = $processed->keys()->all();

                if (! empty($submittedCodes)) {
                    Hostel::where('tenant_id', $this->tenant->id)
                        ->whereNotIn('code', $submittedCodes)
                        ->get()
                        ->each(function (Hostel $hostel) {
                            $hostel->rooms()->each(function (Room $room) {
                                $room->beds()->delete();
                                $room->delete();
                            });

                            $hostel->delete();
                        });
                }

                $this->data['hostels'] = collect($hostels)
                    ->map(function ($hostelData) use ($processed) {
                        $code = $hostelData['code'] ?? null;

                        if ($code && $processed->has($code)) {
                            return $processed->get($code);
                        }

                        return $hostelData;
                    })
                    ->values()
                    ->all();
            });
        } catch (\Exception $e) {
            Log::error('Failed to save hostels', [
                'tenant_id' => $this->tenant->id,
                'error' => $e->getMessage(),
            ]);
        }
    }

    protected function syncRooms(Hostel $hostel, array $hostelData): void
    {
        // Reset rooms/beds before regenerating so the RoomBed counts stay in sync
        $hostel->rooms()->each(function (Room $room) {
            $room->beds()->delete();
            $room->delete();
        });

        $this->generateRooms($hostel, $hostelData);
    }

    protected function generateRooms(Hostel $hostel, array $hostelData): void
    {
        $floors = max(1, (int)($hostelData['floors'] ?? 1));
        $roomTypes = $hostelData['room_types'] ?? [];

        foreach ($roomTypes as $roomTypeData) {
            $type = $roomTypeData['type'];
            $quantity = max(0, (int)($roomTypeData['quantity'] ?? 0));
            $capacity = match($type) {
                'single' => 1,
                'twin' => 2,
                'triple' => 3,
                default => 1,
            };

            for ($i = 1; $i <= $quantity; $i++) {
                $floorNum = (($i - 1) % $floors) + 1;
                $roomNumber = str_pad((string)$floorNum, 2, '0', STR_PAD_LEFT) . '-' . str_pad((string)$i, 3, '0', STR_PAD_LEFT);

                $room = Room::create([
                    'tenant_id' => $hostel->tenant_id,
                    'campus_id' => $hostel->campus_id,
                    'hostel_id' => $hostel->id,
                    'block_code' => 'A',
                    'floor_code' => (string) $floorNum,
                    'number' => $roomNumber,
                    'capacity' => $capacity,
                    'room_type' => ucfirst($type),
                    'is_active' => true,
                ]);

                // Create beds
                for ($bed = 1; $bed <= $capacity; $bed++) {
                    $bedCode = match($bed) {
                        1 => 'A',
                        2 => 'B',
                        3 => 'C',
                        4 => 'D',
                        default => 'A',
                    };

                    RoomBed::firstOrCreate(
                        [
                            'tenant_id' => $hostel->tenant_id,
                            'room_id' => $room->id,
                            'code' => $bedCode,
                        ],
                        [
                            'hostel_id' => $hostel->id,
                            'status' => 'available',
                        ]
                    );
                }
            }
        }
    }

    protected function normalizeHostelAddress(array $hostelData): ?array
    {
        $address = Arr::get($hostelData, 'address');

        if (is_array($address)) {
            return [
                'line1' => $address['line1'] ?? $address['street'] ?? null,
                'line2' => $address['line2'] ?? null,
                'city' => $address['city'] ?? null,
                'state' => $address['state'] ?? null,
                'postal_code' => $address['postal_code'] ?? null,
            ];
        }

        if (filled($address)) {
            return [
                'line1' => $address,
            ];
        }

        return null;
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

    protected function getRoomsStatus($record): string
    {
        if (empty($record['code'])) {
            return 'Save hostel first';
        }

        $hostel = Hostel::where('code', $record['code'])->first();
        if (!$hostel) {
            return 'Hostel not saved yet';
        }

        $roomCount = $hostel->rooms()->count();
        $bedCount = $hostel->rooms()->withCount('beds')->get()->sum('beds_count');

        return "Generated: {$roomCount} rooms / {$bedCount} beds";
    }

    protected function assignCampusManager(?int $userId): void
    {
        if (!$this->tenant || !$userId) {
            return;
        }

        try {
            $user = User::find($userId);
            if (!$user) {
                return;
            }

            // Assign Campus Manager at tenant scope (no hostel_id)
            // This will be handled by StaffAssignmentService with tenant scope
            $this->data['staff']['campus_manager_id'] = $userId;
        } catch (\Exception $e) {
            Log::error('Failed to assign Campus Manager', [
                'tenant_id' => $this->tenant->id,
                'user_id' => $userId,
                'error' => $e->getMessage(),
            ]);
        }
    }

    protected function saveStaffAssignments(array $assignments): void
    {
        if (!$this->tenant) {
            return;
        }

        // Store assignments in data for later processing during activation
        $this->data['staff']['hostel_assignments'] = $assignments;
    }

    protected function renderPreflightChecks(): string
    {
        if (!$this->tenant) {
            return '<p class="text-gray-500">Complete Step 1 first.</p>';
        }

        $wizardData = [
            'hostels' => $this->data['hostels'] ?? [],
            'staff' => $this->data['staff'] ?? [],
            'contacts' => $this->data['contacts'] ?? [],
        ];

        $preflight = $this->preflightService->evaluate($this->tenant, $wizardData);

        $html = '<ul class="space-y-2">';
        if (empty($preflight['errors'])) {
            $html .= '<li class="text-success-600">✅ All checks passed</li>';
        } else {
            foreach ($preflight['errors'] as $error) {
                $hostelCode = $error['hostel_code'] ?? '';
                $field = $error['field'] ?? '';
                $message = $error['message'] ?? '';
                $html .= '<li class="text-danger-600">❌ ' . ($hostelCode ? "[{$hostelCode}] " : '') . $message . '</li>';
            }
        }
        $html .= '</ul>';

        return $html;
    }

    public function saveDraft(): void
    {
        if (!$this->tenant) {
            Notification::make()
                ->title('Error')
                ->body('Please complete Step 1 first')
                ->danger()
                ->send();
            return;
        }

        // Save wizard data to tenant's data field
        $this->tenant->update([
            'data' => array_merge($this->tenant->data ?? [], [
                'wizard' => $this->data,
            ]),
        ]);

        Notification::make()
            ->title('Draft saved')
            ->body('Your progress has been saved. You can resume later.')
            ->success()
            ->send();
    }

    public function activate(): void
    {
        if (!$this->tenant) {
            Notification::make()
                ->title('Error')
                ->body('Please complete Step 1 first')
                ->danger()
                ->send();
            return;
        }

        $wizardData = [
            'hostels' => $this->data['hostels'] ?? [],
            'staff' => $this->data['staff'] ?? [],
            'contacts' => $this->data['contacts'] ?? [],
        ];

        $preflight = $this->preflightService->evaluate($this->tenant, $wizardData);

        if (!$preflight['passed']) {
            $errors = collect($preflight['errors'])->pluck('message')->join(', ');
            Notification::make()
                ->title('Pre-flight checks failed')
                ->body($errors)
                ->danger()
                ->send();
            return;
        }

        try {
            DB::transaction(function () use ($wizardData) {
                // Assign staff
                $this->assignAllStaff($wizardData);

                // Activate tenant
                $this->tenant->update([
                    'status' => \App\Enums\TenantStatus::ACTIVE,
                ]);

                // Dispatch TenantActivated event
                event(new TenantActivated($this->tenant, $wizardData));

                Log::info('Tenant activated', [
                    'tenant_id' => $this->tenant->id,
                    'code' => $this->tenant->code,
                ]);
            });

            Notification::make()
                ->title('Tenant activated')
                ->body('OTP invitations are being sent to assigned staff.')
                ->success()
                ->send();
            
            $this->redirect(route('filament.admin.resources.tenants.index'));

        } catch (\Exception $e) {
            Log::error('Failed to activate tenant', [
                'tenant_id' => $this->tenant->id,
                'error' => $e->getMessage(),
            ]);

            Notification::make()
                ->title('Activation failed')
                ->body($e->getMessage())
                ->danger()
                ->send();
        }
    }

    protected function assignAllStaff(array $wizardData): void
    {
        // Assign Campus Manager (tenant-scope)
        if (!empty($wizardData['staff']['campus_manager_id'])) {
            $cmUser = User::find($wizardData['staff']['campus_manager_id']);
            if ($cmUser) {
                // Update user's tenant_id
                $cmUser->update(['tenant_id' => $this->tenant->id]);
            }
        }

        // Assign hostel-scoped staff
        $assignments = $wizardData['staff']['hostel_assignments'] ?? [];
        foreach ($assignments as $assignment) {
            $hostelId = $assignment['hostel_id'] ?? null;
            if (!$hostelId) {
                continue;
            }

            $roles = [
                'rector_id' => 'Rector',
                'warden_id' => 'Warden',
                'guard_id' => 'Guard',
                'hk_supervisor_id' => 'HK Supervisor',
                'rm_supervisor_id' => 'RM Supervisor',
                'laundry_manager_id' => 'Laundry Manager',
                'sports_manager_id' => 'Sports Manager',
            ];

            foreach ($roles as $field => $roleName) {
                if (empty($assignment[$field])) {
                    continue;
                }

                // Skip if marked N/A
                if (($field === 'laundry_manager_id' && ($assignment['laundry_na'] ?? false)) ||
                    ($field === 'sports_manager_id' && ($assignment['sports_na'] ?? false))) {
                    continue;
                }

                $user = User::find($assignment[$field]);
                if ($user) {
                    // Update user's tenant_id
                    $user->update(['tenant_id' => $this->tenant->id]);

                    // Create staff assignment
                    DB::table('staff_assignments')->insert([
                        'tenant_id' => $this->tenant->id,
                        'user_id' => $user->id,
                        'hostel_id' => $hostelId,
                        'assigned_at' => now(),
                        'assigned_by' => Auth::id(),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }
    }
}

