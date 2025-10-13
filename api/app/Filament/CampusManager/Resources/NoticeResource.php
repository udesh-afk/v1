<?php

namespace App\Filament\CampusManager\Resources;

use App\Filament\CampusManager\Resources\NoticeResource\Pages;
use App\Models\Campus;
use App\Models\Hostel;
use App\Models\Notice;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

class NoticeResource extends Resource
{
    protected static ?string $model = Notice::class;

    protected static ?string $navigationIcon = 'heroicon-o-megaphone';

    protected static ?string $navigationGroup = 'Communications';

    protected static ?string $navigationLabel = 'Notices';

    protected static ?int $navigationSort = 8;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Notice Details')
                    ->columns(2)
                    ->schema([
                        Forms\Components\TextInput::make('title')
                            ->label('Title')
                            ->required()
                            ->maxLength(255)
                            ->columnSpanFull(),
                        Forms\Components\RichEditor::make('body')
                            ->label('Content')
                            ->required()
                            ->columnSpanFull()
                            ->toolbarButtons([
                                'bold',
                                'bulletList',
                                'h2',
                                'h3',
                                'italic',
                                'orderedList',
                                'redo',
                                'strike',
                                'underline',
                                'undo',
                            ]),
                    ]),

                Forms\Components\Section::make('Targeting')
                    ->columns(2)
                    ->schema([
                        Forms\Components\Select::make('campus_id')
                            ->label('Campus')
                            ->relationship('campus', 'name')
                            ->searchable()
                            ->preload()
                            ->live(),
                        Forms\Components\Select::make('hostel_id')
                            ->label('Hostel')
                            ->relationship('hostel', 'name')
                            ->searchable()
                            ->preload()
                            ->helperText('Leave empty to target all hostels'),
                        Forms\Components\Select::make('audience')
                            ->label('Audience')
                            ->options([
                                'students' => 'Students Only',
                                'staff' => 'Staff Only',
                                'both' => 'Both Students & Staff',
                            ])
                            ->default('students')
                            ->required()
                            ->native(false),
                        Forms\Components\CheckboxList::make('channels')
                            ->label('Notification Channels')
                            ->options([
                                'push' => 'Push Notification',
                                'email' => 'Email',
                            ])
                            ->default(['push'])
                            ->columns(2)
                            ->helperText('Select channels to send notification'),
                    ]),

                Forms\Components\Section::make('Scheduling')
                    ->columns(2)
                    ->schema([
                        Forms\Components\DateTimePicker::make('publish_at')
                            ->label('Publish At')
                            ->helperText('Leave empty to publish immediately')
                            ->native(false)
                            ->seconds(false)
                            ->timezone('Asia/Kolkata'),
                        Forms\Components\DateTimePicker::make('expires_at')
                            ->label('Expires At')
                            ->helperText('Notice will be hidden after this date')
                            ->native(false)
                            ->seconds(false)
                            ->timezone('Asia/Kolkata')
                            ->after('publish_at'),
                        Forms\Components\Select::make('status')
                            ->label('Status')
                            ->options([
                                'draft' => 'Draft',
                                'scheduled' => 'Scheduled',
                                'published' => 'Published',
                            ])
                            ->default('draft')
                            ->required()
                            ->native(false)
                            ->disabled(fn ($record) => $record && $record->status === 'published'),
                    ]),

                Forms\Components\Section::make('Attachments')
                    ->description('Upload documents or images (optional)')
                    ->schema([
                        Forms\Components\FileUpload::make('attachment')
                            ->label('Attachment')
                            ->disk('s3')
                            ->directory('notices')
                            ->acceptedFileTypes(['application/pdf', 'image/*'])
                            ->maxSize(5120) // 5MB
                            ->helperText('PDF or images only, max 5MB'),
                    ])
                    ->collapsible(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('title')
                    ->label('Title')
                    ->searchable()
                    ->sortable()
                    ->limit(50),
                Tables\Columns\TextColumn::make('audience')
                    ->label('Audience')
                    ->badge()
                    ->colors([
                        'primary' => 'students',
                        'warning' => 'staff',
                        'success' => 'both',
                    ])
                    ->formatStateUsing(fn (string $state): string => ucfirst($state)),
                Tables\Columns\TextColumn::make('hostel.name')
                    ->label('Hostel')
                    ->searchable()
                    ->sortable()
                    ->default('All Hostels'),
                Tables\Columns\TextColumn::make('status')
                    ->label('Status')
                    ->badge()
                    ->colors([
                        'gray' => 'draft',
                        'warning' => 'scheduled',
                        'success' => 'published',
                    ])
                    ->sortable(),
                Tables\Columns\IconColumn::make('channels')
                    ->label('Push')
                    ->boolean()
                    ->getStateUsing(fn ($record) => in_array('push', $record->channels ?? []))
                    ->alignCenter(),
                Tables\Columns\IconColumn::make('channels_email')
                    ->label('Email')
                    ->boolean()
                    ->getStateUsing(fn ($record) => in_array('email', $record->channels ?? []))
                    ->alignCenter(),
                Tables\Columns\TextColumn::make('publish_at')
                    ->label('Publish Date')
                    ->dateTime('d M Y H:i')
                    ->sortable()
                    ->default('Immediate'),
                Tables\Columns\TextColumn::make('expires_at')
                    ->label('Expires')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime('d M Y')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->options([
                        'draft' => 'Draft',
                        'scheduled' => 'Scheduled',
                        'published' => 'Published',
                    ]),
                Tables\Filters\SelectFilter::make('audience')
                    ->options([
                        'students' => 'Students',
                        'staff' => 'Staff',
                        'both' => 'Both',
                    ]),
                Tables\Filters\SelectFilter::make('hostel_id')
                    ->label('Hostel')
                    ->relationship('hostel', 'name')
                    ->searchable()
                    ->preload(),
                Tables\Filters\Filter::make('active')
                    ->label('Active Only')
                    ->query(fn (Builder $query): Builder => $query->where('status', 'published')
                        ->where(function ($q) {
                            $q->whereNull('expires_at')
                                ->orWhere('expires_at', '>', now());
                        })),
            ])
            ->actions([
                Tables\Actions\Action::make('publish')
                    ->label('Publish Now')
                    ->icon('heroicon-o-paper-airplane')
                    ->color('success')
                    ->requiresConfirmation()
                    ->action(function (Notice $record) {
                        $record->publish();
                        \Filament\Notifications\Notification::make()
                            ->success()
                            ->title('Notice Published')
                            ->body('The notice has been published and notifications are being sent.')
                            ->send();
                    })
                    ->visible(fn (Notice $record) => $record->status !== 'published'),
                Tables\Actions\ViewAction::make(),
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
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
            'index' => Pages\ListNotices::route('/'),
            'create' => Pages\CreateNotice::route('/create'),
            'view' => Pages\ViewNotice::route('/{record}'),
            'edit' => Pages\EditNotice::route('/{record}/edit'),
        ];
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->with(['campus', 'hostel']);
    }

    public static function canAccess(): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return Auth::check() && $user && $user->hasAnyRole(['Campus Manager', 'Super Admin']);
    }
}

