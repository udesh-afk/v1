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
                        Forms\Components\TextInput::make('student_uid')
                            ->label('Student UID')
                            ->required()
                            ->unique(ignoreRecord: true)
                            ->maxLength(50),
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
                            ->relationship('hostel', 'name')
                            ->searchable()
                            ->preload()
                            ->required(),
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
                Tables\Columns\TextColumn::make('user.name')
                    ->label('Name')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('roll_no')
                    ->label('Roll No.')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('user.phone')
                    ->label('Phone')
                    ->searchable()
                    ->toggleable(),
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
                Tables\Columns\TextColumn::make('user.is_active')
                    ->label('Status')
                    ->badge()
                    ->formatStateUsing(fn (bool $state): string => $state ? 'Active' : 'Inactive')
                    ->color(fn (bool $state): string => $state ? 'success' : 'gray'),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('hostel_id')
                    ->label('Hostel')
                    ->relationship('hostel', 'name')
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
                Tables\Filters\SelectFilter::make('user.gender')
                    ->label('Gender')
                    ->relationship('user', 'gender')
                    ->options([
                        'male' => 'Male',
                        'female' => 'Female',
                        'other' => 'Other',
                    ]),
                Tables\Filters\TernaryFilter::make('user.is_active')
                    ->label('Active Status')
                    ->placeholder('All')
                    ->trueLabel('Active Only')
                    ->falseLabel('Inactive Only'),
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
                    ->action(fn (Student $record) => $record->user->update(['is_active' => true]))
                    ->visible(fn (Student $record) => !$record->user->is_active),
                Tables\Actions\Action::make('deactivate')
                    ->label('Deactivate')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->action(fn (Student $record) => $record->user->update(['is_active' => false]))
                    ->visible(fn (Student $record) => $record->user->is_active),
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
            ->with(['user', 'hostel']);
    }

    public static function canAccess(): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return Auth::check() && $user && $user->hasAnyRole(['Campus Manager', 'Super Admin']);
    }
}

