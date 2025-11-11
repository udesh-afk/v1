<?php

namespace App\Filament\CampusManager\Resources;

use App\Filament\CampusManager\Resources\StudentResource\Pages;
use App\Models\Hostel;
use App\Models\Student;
use App\Models\User;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class StudentResource extends Resource
{
    protected static ?string $model = Student::class;

    protected static ?string $navigationIcon = 'heroicon-o-academic-cap';

    protected static ?string $navigationGroup = 'Student Management';

    protected static ?string $navigationLabel = 'Students';

    protected static ?int $navigationSort = 1;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('User Account')
                    ->columns(2)
                    ->schema([
                        Forms\Components\TextInput::make('user.name')
                            ->label('Name')
                            ->required()
                            ->maxLength(255),
                        Forms\Components\TextInput::make('user.email')
                            ->label('Email')
                            ->email()
                            ->required()
                            ->maxLength(255),
                        Forms\Components\TextInput::make('user.phone')
                            ->label('Phone')
                            ->tel()
                            ->required()
                            ->maxLength(20),
                        Forms\Components\Select::make('user.gender')
                            ->label('Gender')
                            ->options([
                                'male' => 'Male',
                                'female' => 'Female',
                                'other' => 'Other',
                            ])
                            ->required(),
                        Forms\Components\DatePicker::make('user.dob')
                            ->label('Date of Birth')
                            ->required()
                            ->maxDate(now()->subYears(15)),
                    ]),

                Forms\Components\Section::make('Student Details')
                    ->columns(2)
                    ->schema([
                        Forms\Components\Placeholder::make('student_uid_display')
                            ->label('Student UID')
                            ->content(function (?Student $record) {
                                if ($record && $record->student_uid) {
                                    return $record->student_uid;
                                }

                                $tenantCode = function_exists('tenant') && tenant()?->code
                                    ? strtoupper(tenant()->code)
                                    : 'STD';

                                $currentYear = now()->format('Y');

                                return sprintf('%s-%s-###', $tenantCode, $currentYear);
                            })
                            ->helperText('Automatically generated when the student is saved'),
                        Forms\Components\TextInput::make('roll_no')
                            ->label('Roll Number')
                            ->maxLength(50),
                        Forms\Components\TextInput::make('program')
                            ->label('Program')
                            ->maxLength(100),
                        Forms\Components\Select::make('year_of_study')
                            ->label('Year of Study')
                            ->options([
                                1 => 'First Year',
                                2 => 'Second Year',
                                3 => 'Third Year',
                                4 => 'Fourth Year',
                                5 => 'Fifth Year',
                            ])
                            ->native(false),
                        Forms\Components\TextInput::make('admission_year')
                            ->label('Admission Year')
                            ->numeric()
                            ->minValue(2000)
                            ->maxValue((int) date('Y')),
                        Forms\Components\Select::make('hostel_id')
                            ->label('Hostel')
                            ->options(function () {
                                return \App\Models\Hostel::pluck('name', 'id')->toArray();
                            })
                            ->searchable()
                            ->preload()
                            ->required()
                            ->placeholder('Select a hostel'),
                    ]),

                Forms\Components\Section::make('Guardian Information')
                    ->columns(2)
                    ->schema([
                        Forms\Components\TextInput::make('guardian.name')
                            ->label('Guardian Name')
                            ->maxLength(255),
                        Forms\Components\TextInput::make('guardian.phone')
                            ->label('Guardian Phone')
                            ->tel()
                            ->maxLength(20),
                        Forms\Components\TextInput::make('guardian.email')
                            ->label('Guardian Email')
                            ->email()
                            ->maxLength(255),
                        Forms\Components\TextInput::make('guardian.relation')
                            ->label('Relation')
                            ->maxLength(50),
                    ]),

                Forms\Components\Section::make('Address')
                    ->schema([
                        Forms\Components\Textarea::make('correspondence_address.street')
                            ->label('Street Address')
                            ->rows(2),
                        Forms\Components\Grid::make(3)
                            ->schema([
                                Forms\Components\TextInput::make('correspondence_address.city')
                                    ->label('City'),
                                Forms\Components\TextInput::make('correspondence_address.state')
                                    ->label('State'),
                                Forms\Components\TextInput::make('correspondence_address.pincode')
                                    ->label('Pincode')
                                    ->maxLength(10),
                            ]),
                    ]),

                Forms\Components\Section::make('Medical Notes')
                    ->description('Encrypted and accessible only with tap-to-reveal')
                    ->schema([
                        Forms\Components\Textarea::make('medical_notes.notes')
                            ->label('Medical Information')
                            ->rows(3)
                            ->helperText('Any medical conditions, allergies, or special requirements'),
                    ])
                    ->collapsible(),

                Forms\Components\Section::make('Payment Information')
                    ->description('Hostel fee payment tracking (for admission/entry purposes)')
                    ->columns(2)
                    ->schema([
                        Forms\Components\Toggle::make('hostel_fee_paid')
                            ->label('Hostel Fee Paid')
                            ->default(false)
                            ->helperText('Mark if student has paid hostel fees')
                            ->columnSpanFull(),
                        Forms\Components\Select::make('payment_mode')
                            ->label('Payment Mode')
                            ->options([
                                'cash' => 'Cash',
                                'upi' => 'UPI',
                                'card' => 'Card',
                                'bank' => 'Bank Transfer',
                                'cheque' => 'Cheque',
                            ])
                            ->native(false)
                            ->visible(fn (Forms\Get $get) => $get('hostel_fee_paid')),
                        Forms\Components\TextInput::make('payment_amount')
                            ->label('Amount (₹)')
                            ->numeric()
                            ->prefix('₹')
                            ->minValue(0)
                            ->visible(fn (Forms\Get $get) => $get('hostel_fee_paid')),
                        Forms\Components\DatePicker::make('payment_date')
                            ->label('Payment Date')
                            ->maxDate(now())
                            ->visible(fn (Forms\Get $get) => $get('hostel_fee_paid')),
                        Forms\Components\TextInput::make('payment_reference')
                            ->label('Receipt/Transaction No.')
                            ->maxLength(255)
                            ->visible(fn (Forms\Get $get) => $get('hostel_fee_paid')),
                        Forms\Components\Textarea::make('payment_notes')
                            ->label('Payment Notes')
                            ->rows(2)
                            ->columnSpanFull()
                            ->visible(fn (Forms\Get $get) => $get('hostel_fee_paid')),
                    ])
                    ->collapsible(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('student_uid')
                    ->label('Student UID')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('user_id')
                    ->label('Name')
                    ->formatStateUsing(function ($state) {
                        $user = \App\Models\User::on('pgsql')->find($state);
                        return $user ? $user->name : 'Unknown';
                    })
                    ->searchable(false) // Can't search across databases easily
                    ->sortable(false),
                Tables\Columns\TextColumn::make('roll_no')
                    ->label('Roll No.')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('user_id')
                    ->label('Phone')
                    ->formatStateUsing(function ($state) {
                        $user = \App\Models\User::on('pgsql')->find($state);
                        return $user ? $user->phone : 'Unknown';
                    })
                    ->toggleable()
                    ->searchable(false)
                    ->sortable(false),
                Tables\Columns\TextColumn::make('program')
                    ->label('Program')
                    ->searchable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('year_of_study')
                    ->label('Year')
                    ->badge()
                    ->sortable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('hostel.name')
                    ->label('Hostel')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\IconColumn::make('hostel_fee_paid')
                    ->label('Fee Paid')
                    ->boolean()
                    ->sortable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('payment_amount')
                    ->label('Amount')
                    ->money('INR')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                Tables\Columns\TextColumn::make('user_id')
                    ->label('Status')
                    ->badge()
                    ->formatStateUsing(function ($state) {
                        $user = \App\Models\User::on('pgsql')->find($state);
                        return $user ? ucfirst($user->status) : 'Unknown';
                    })
                    ->color(function ($state) {
                        $user = \App\Models\User::on('pgsql')->find($state);
                        if (!$user) return 'gray';
                        
                        return match($user->status) {
                            'Active' => 'success',
                            'Inactive' => 'gray',
                            default => 'warning',
                        };
                    }),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('hostel_id')
                    ->label('Hostel')
                    ->options(function () {
                        return \App\Models\Hostel::pluck('name', 'id')->toArray();
                    })
                    ->searchable()
                    ->preload(),
                Tables\Filters\SelectFilter::make('year_of_study')
                    ->label('Year of Study')
                    ->options([
                        1 => 'First Year',
                        2 => 'Second Year',
                        3 => 'Third Year',
                        4 => 'Fourth Year',
                        5 => 'Fifth Year',
                    ]),
                Tables\Filters\SelectFilter::make('user_gender')
                    ->label('Gender')
                    ->options([
                        'male' => 'Male',
                        'female' => 'Female',
                        'other' => 'Other',
                    ])
                    ->query(function ($query, $state) {
                        if (!$state) return;
                        
                        // Get user IDs from central database with matching gender
                        $userIds = \App\Models\User::on('pgsql')
                            ->where('gender', $state)
                            ->where('tenant_id', tenancy()->tenant->id)
                            ->pluck('id');
                        
                        $query->whereIn('user_id', $userIds);
                    }),
                Tables\Filters\SelectFilter::make('user_status')
                    ->label('Status')
                    ->options([
                        'Active' => 'Active',
                        'Inactive' => 'Inactive',
                    ])
                    ->placeholder('All')
                    ->query(function ($query, $state) {
                        if (!$state) return;
                        
                        // Get user IDs from central database with matching status
                        $userIds = \App\Models\User::on('pgsql')
                            ->where('status', $state)
                            ->where('tenant_id', tenancy()->tenant->id)
                            ->pluck('id');
                        
                        $query->whereIn('user_id', $userIds);
                    }),
                Tables\Filters\TernaryFilter::make('hostel_fee_paid')
                    ->label('Fee Payment Status')
                    ->placeholder('All')
                    ->trueLabel('Paid Only')
                    ->falseLabel('Unpaid Only'),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
                Tables\Actions\EditAction::make(),
                Tables\Actions\Action::make('activate')
                    ->label('Activate')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->requiresConfirmation()
                    ->action(function (Student $record) {
                        $user = \App\Models\User::on('pgsql')->find($record->user_id);
                        if ($user) {
                            $user->update(['status' => 'Active']);
                        }
                    })
                    ->visible(function (Student $record) {
                        $user = \App\Models\User::on('pgsql')->find($record->user_id);
                        return $user && $user->status !== 'Active';
                    }),
                Tables\Actions\Action::make('deactivate')
                    ->label('Deactivate')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->action(function (Student $record) {
                        $user = \App\Models\User::on('pgsql')->find($record->user_id);
                        if ($user) {
                            $user->update(['status' => 'Inactive']);
                        }
                    })
                    ->visible(function (Student $record) {
                        $user = \App\Models\User::on('pgsql')->find($record->user_id);
                        return $user && $user->status === 'Active';
                    }),
                Tables\Actions\Action::make('allocate_room')
                    ->label('Allocate Room')
                    ->icon('heroicon-o-home')
                    ->color('success')
                    ->modalHeading('Allocate Room for Student')
                    ->modalDescription('Select an available room and bed for this student.')
                    ->modalContent(function (Student $record) {
                        return view('filament.campus-manager.modals.allocate-room', [
                            'student' => $record,
                            'availableRooms' => static::getAvailableRooms($record),
                        ]);
                    })
                    ->form([
                        Forms\Components\Select::make('room_id')
                            ->label('Room')
                            ->options(function (Student $record) {
                                return static::getAvailableRooms($record)->pluck('label', 'id');
                            })
                            ->required()
                            ->live()
                            ->afterStateUpdated(function ($state, callable $set) {
                                $set('bed_id', null);
                            }),
                        Forms\Components\Select::make('bed_id')
                            ->label('Bed')
                            ->options(function (callable $get, Student $record) {
                                $roomId = $get('room_id');
                                if (!$roomId) return [];

                                $rooms = static::getAvailableRooms($record);
                                $room = $rooms->firstWhere('id', $roomId);
                                return collect($room['beds'] ?? [])->pluck('code', 'id');
                            })
                            ->required(),
                        Forms\Components\DatePicker::make('effective_from')
                            ->label('Effective From')
                            ->default(now()->toDateString())
                            ->required(),
                        Forms\Components\Textarea::make('note')
                            ->label('Note (Optional)')
                            ->placeholder('Special requirements or allocation notes')
                            ->maxLength(255),
                    ])
                    ->action(function (array $data, Student $record) {
                        static::allocateRoom($record, $data);
                    })
                    ->visible(fn (Student $record) => !$record->roomAllocations()->active()->exists()),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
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
            'index' => Pages\ListStudents::route('/'),
            'create' => Pages\CreateStudent::route('/create'),
            'view' => Pages\ViewStudent::route('/{record}'),
            'edit' => Pages\EditStudent::route('/{record}/edit'),
        ];
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->with(['hostel']); // Only eager load hostel, user is cross-database
    }

    public static function canAccess(): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return Auth::check() && $user && $user->hasAnyRole(['Campus Manager', 'Super Admin', 'Rector']);
    }

    private static function getAvailableRooms(Student $student): \Illuminate\Support\Collection
    {
        return Room::with(['beds', 'hostel'])
            ->whereHas('hostel', function ($q) use ($student) {
                $q->where('campus_id', $student->user->campus_id ?? null);
            })
            ->whereHas('beds', function ($q) {
                $q->where('status', 'available');
            })
            ->get()
            ->map(function ($room) {
                $availableBeds = $room->beds->where('status', 'available');
                return [
                    'id' => $room->id,
                    'label' => "Room {$room->number} ({$availableBeds->count()} available beds)",
                    'hostel' => $room->hostel->name,
                    'beds' => $availableBeds->map(fn($bed) => [
                        'id' => $bed->id,
                        'code' => $bed->code,
                    ])->toArray(),
                ];
            });
    }

    private static function allocateRoom(Student $student, array $data): void
    {
        $bed = \App\Models\RoomBed::findOrFail($data['bed_id']);

        // Check if bed is still available
        if ($bed->status !== 'available') {
            \Filament\Notifications\Notification::make()
                ->title('Bed no longer available')
                ->body('The selected bed is no longer available for allocation.')
                ->danger()
                ->send();
            return;
        }

        // Check for existing active allocation
        $existingAllocation = $student->roomAllocations()->active()->first();
        if ($existingAllocation) {
            \Filament\Notifications\Notification::make()
                ->title('Student already has an active allocation')
                ->body('Please deallocate the current room before assigning a new one.')
                ->warning()
                ->send();
            return;
        }

        // Create the allocation using the existing API logic
        $allocationController = app(\App\Http\Controllers\Api\V1\RoomAllocationController::class);

        try {
            $request = new \Illuminate\Http\Request([
                'student_id' => $student->id,
                'room_bed_id' => $bed->id,
                'effective_from' => $data['effective_from'],
                'note' => $data['note'] ?? null,
            ]);

            $allocationController->store($request);

            \Filament\Notifications\Notification::make()
                ->title('Room allocated successfully')
                ->body("Student allocated to Room {$bed->room->number}, Bed {$bed->code}")
                ->success()
                ->send();
        } catch (\Exception $e) {
            \Filament\Notifications\Notification::make()
                ->title('Allocation failed')
                ->body('Failed to allocate room: ' . $e->getMessage())
                ->danger()
                ->send();
        }
    }
}

