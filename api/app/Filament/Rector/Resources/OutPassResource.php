<?php

namespace App\Filament\Rector\Resources;

use App\Enums\OutPassStatus;
use App\Filament\Rector\Resources\OutPassResource\Pages;
use App\Enums\OutPassType;
use App\Filament\Rector\Resources\OutPassResource\RelationManagers\HistoriesRelationManager;
use App\Models\Domain\OutPass\OutPass;
use App\Services\OutPassExpiryService;
use App\Services\StepUpOtpService;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Actions\Action as RowAction;
use Filament\Tables\Actions\BulkAction;
use Filament\Tables\Actions\ViewAction;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Filament\Notifications\Notification;

class OutPassResource extends Resource
{
    protected static ?string $model = OutPass::class;

    protected static ?string $navigationIcon = 'heroicon-o-ticket';

    protected static ?string $navigationLabel = 'Out-Pass Approvals';

    protected static ?string $navigationGroup = 'Approvals';

    protected static ?int $navigationSort = 1;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Decision')
                    ->schema([
                        Select::make('status')
                            ->options([
                                OutPassStatus::APPROVED->value => OutPassStatus::APPROVED->label(),
                                OutPassStatus::DECLINED->value => OutPassStatus::DECLINED->label(),
                            ])
                            ->required()
                            ->disabled(fn (OutPass $record) => $record->status !== OutPassStatus::PENDING),
                        Textarea::make('note')
                            ->label('Decision note')
                            ->maxLength(500)
                            ->required(fn (OutPass $record) => $record->status === OutPassStatus::PENDING),
                    ])->description('Approve or decline the request'),
            ]);
    }

    public static function table(Table $table): Table
    {
        $tenantId = Auth::user()?->tenant_id;

        app(OutPassExpiryService::class)->expirePendingOlderThan($tenantId);

        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query
                ->with(['student.user', 'hostel'])
                ->where('tenant_id', $tenantId)
                ->where('status', OutPassStatus::PENDING) // Rector only sees pending
                ->orderBy('requested_at', 'asc')) // Oldest first
            ->columns([
                TextColumn::make('student.user.name')
                    ->label('Student')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('hostel.name')
                    ->label('Hostel')
                    ->sortable(),
                TextColumn::make('student.user.phone')
                    ->label('Phone')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                BadgeColumn::make('reason')
                    ->label('Reason')
                    ->formatStateUsing(fn (?OutPassType $state) => $state?->label() ?? '—')
                    ->color(fn (?OutPassType $state): string => match ($state) {
                        OutPassType::NORMAL => 'primary',
                        OutPassType::LEAVE => 'warning',
                        OutPassType::SICK => 'danger',
                        OutPassType::EMERGENCY_EXIT => 'gray',
                        default => 'secondary',
                    }),
                IconColumn::make('overnight')
                    ->label('Overnight')
                    ->boolean(),
                TextColumn::make('requested_at')
                    ->label('Requested')
                    ->dateTime('d M Y H:i')
                    ->sortable(),
                TextColumn::make('requested_out_time')
                    ->label('Exit Time')
                    ->dateTime('d M Y H:i')
                    ->toggleable(),
                TextColumn::make('expected_in_date')
                    ->label('Expected Return')
                    ->date('d M Y')
                    ->toggleable(),
                TextColumn::make('time_elapsed')
                    ->label('Time Elapsed')
                    ->getStateUsing(function (OutPass $record) {
                        $hours = now()->diffInHours($record->requested_at);
                        if ($hours < 24) {
                            return "{$hours}h ago";
                        }
                        $days = now()->diffInDays($record->requested_at);
                        return "{$days}d ago";
                    })
                    ->badge()
                    ->color(fn (string $state): string => str_contains($state, 'd') ? 'danger' : 'warning'),
            ])
            ->defaultSort('requested_at', 'asc')
            ->filters([
                SelectFilter::make('hostel')
                    ->relationship('hostel', 'name')
                    ->label('Hostel'),
                TernaryFilter::make('overnight')
                    ->label('Overnight'),
                SelectFilter::make('reason')
                    ->options(
                        collect(OutPassType::cases())
                            ->mapWithKeys(fn (OutPassType $type) => [$type->value => $type->label()])
                            ->toArray()
                    )
                    ->label('Reason'),
            ])
            ->actions([
                ViewAction::make(),
                RowAction::make('approve')
                    ->label('Approve')
                    ->icon('heroicon-o-check-circle')
                    ->color('success')
                    ->requiresConfirmation()
                    ->modalHeading('Approve Out-Pass')
                    ->modalDescription('This action requires step-up authentication. You will need to verify OTP.')
                    ->form([
                        Textarea::make('note')
                            ->label('Approval Note')
                            ->maxLength(500)
                            ->required(),
                    ])
                    ->visible(fn (OutPass $record) => $record->status === OutPassStatus::PENDING)
                    ->action(function (OutPass $record, array $data, StepUpOtpService $stepUpOtpService): void {
                        $user = Auth::user();
                        
                        // Check if step-up OTP is recently verified
                        if (!$stepUpOtpService->isRecentlyVerified($user, StepUpOtpService::PURPOSE_RECTOR_APPROVAL)) {
                            Notification::make()
                                ->danger()
                                ->title('Step-Up Authentication Required')
                                ->body('E_STEPUP_REQUIRED: Please verify OTP before approving. Use the "Verify OTP" action first.')
                                ->send();
                            return;
                        }

                        // Check for 24-hour expiry
                        $expiryTime = $record->requested_at->copy()->addHours(24);
                        if (now()->isAfter($expiryTime)) {
                            $previous = $record->status;
                            $record->forceFill([
                                'status' => OutPassStatus::EXPIRED,
                                'decided_at' => now(),
                                'note' => 'Automatically expired after 24 hours',
                                'decision_by' => null,
                            ])->save();
                            $record->recordHistory($previous, OutPassStatus::EXPIRED, 'Automatically expired');
                            
                            Notification::make()
                                ->warning()
                                ->title('409 Conflict: Out-Pass Expired')
                                ->body('This out-pass has expired and cannot be approved.')
                                ->send();
                            return;
                        }

                        $wasEmergency = $record->reason === OutPassType::EMERGENCY_EXIT;
                        $previous = $record->status;
                        $note = $data['note'] ?? 'Approved by Rector';

                        if ($wasEmergency) {
                            $note .= ' • Emergency Exit converted to Approved Leave';
                        }

                        $record->forceFill([
                            'status' => OutPassStatus::APPROVED,
                            'decided_at' => now(),
                            'note' => $note,
                            'decision_by' => $user->id,
                            'reason' => $wasEmergency ? OutPassType::LEAVE : $record->reason,
                        ])->save();
                        $record->recordHistory($previous, OutPassStatus::APPROVED, $note, actorId: $user->id);
                        
                        Notification::make()
                            ->success()
                            ->title('Out-Pass Approved')
                            ->body("Out-pass for {$record->student->user->name} has been approved.")
                            ->send();
                    }),
                RowAction::make('decline')
                    ->label('Decline')
                    ->icon('heroicon-o-x-circle')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->modalHeading('Decline Out-Pass')
                    ->form([
                        Textarea::make('note')
                            ->label('Decline Reason')
                            ->maxLength(500)
                            ->required(),
                    ])
                    ->visible(fn (OutPass $record) => $record->status === OutPassStatus::PENDING)
                    ->action(function (OutPass $record, array $data): void {
                        $user = Auth::user();
                        $previous = $record->status;
                        $record->forceFill([
                            'status' => OutPassStatus::DECLINED,
                            'decided_at' => now(),
                            'note' => $data['note'],
                            'decision_by' => $user->id,
                        ])->save();
                        $record->recordHistory($previous, OutPassStatus::DECLINED, $data['note'], actorId: $user->id);
                        
                        Notification::make()
                            ->success()
                            ->title('Out-Pass Declined')
                            ->body("Out-pass for {$record->student->user->name} has been declined.")
                            ->send();
                    }),
                RowAction::make('verify_otp')
                    ->label('Verify OTP')
                    ->icon('heroicon-o-shield-check')
                    ->color('warning')
                    ->requiresConfirmation()
                    ->modalHeading('Step-Up Authentication')
                    ->modalDescription('You need to verify OTP before approving out-passes. This verification is valid for 10 minutes.')
                    ->form([
                        \Filament\Forms\Components\TextInput::make('otp_code')
                            ->label('OTP Code')
                            ->numeric()
                            ->length(6)
                            ->required()
                            ->helperText('Enter the 6-digit OTP sent to your phone'),
                    ])
                    ->action(function (array $data, StepUpOtpService $stepUpOtpService): void {
                        $user = Auth::user();
                        $isValid = $stepUpOtpService->verifyOtp($user, StepUpOtpService::PURPOSE_RECTOR_APPROVAL, $data['otp_code']);
                        
                        if ($isValid) {
                            Notification::make()
                                ->success()
                                ->title('OTP Verified')
                                ->body('You can now approve out-passes for the next 10 minutes.')
                                ->send();
                        } else {
                            Notification::make()
                                ->danger()
                                ->title('Invalid OTP')
                                ->body('The OTP code is invalid or expired. Please request a new OTP.')
                                ->send();
                        }
                    }),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    BulkAction::make('request_otp')
                        ->label('Request OTP for Bulk Approval')
                        ->icon('heroicon-o-shield-check')
                        ->color('warning')
                        ->action(function (StepUpOtpService $stepUpOtpService): void {
                            $user = Auth::user();
                            try {
                                $result = $stepUpOtpService->startOtp($user, StepUpOtpService::PURPOSE_RECTOR_APPROVAL, 'sms');
                                Notification::make()
                                    ->success()
                                    ->title('OTP Sent')
                                    ->body('OTP has been sent to your phone. Please verify it before bulk approving.')
                                    ->send();
                            } catch (\Exception $e) {
                                Notification::make()
                                    ->danger()
                                    ->title('Failed to Send OTP')
                                    ->body($e->getMessage())
                                    ->send();
                            }
                        }),
                    BulkAction::make('approve')
                        ->label('Approve Selected')
                        ->icon('heroicon-o-check-circle')
                        ->color('success')
                        ->requiresConfirmation()
                        ->modalHeading('Bulk Approve Out-Passes')
                        ->modalDescription('This action requires step-up authentication. Make sure you have verified OTP recently.')
                        ->form([
                            Textarea::make('note')
                                ->label('Approval Note')
                                ->maxLength(500)
                                ->default('Bulk approved by Rector'),
                        ])
                        ->action(function (Collection $records, array $data, StepUpOtpService $stepUpOtpService): void {
                            $user = Auth::user();
                            
                            // Check if step-up OTP is recently verified
                            if (!$stepUpOtpService->isRecentlyVerified($user, StepUpOtpService::PURPOSE_RECTOR_APPROVAL)) {
                                Notification::make()
                                    ->danger()
                                    ->title('Step-Up Authentication Required')
                                    ->body('E_STEPUP_REQUIRED: Please verify OTP before bulk approving. Use the "Request OTP" action first.')
                                    ->send();
                                return;
                            }

                            $approved = 0;
                            $failed = 0;
                            $errors = [];

                            foreach ($records as $record) {
                                if ($record->status !== OutPassStatus::PENDING) {
                                    $failed++;
                                    $errors[] = "Out-pass #{$record->id} is not pending";
                                    continue;
                                }

                                // Check for 24-hour expiry
                                $expiryTime = $record->requested_at->copy()->addHours(24);
                                if (now()->isAfter($expiryTime)) {
                                    $previous = $record->status;
                                    $record->forceFill([
                                        'status' => OutPassStatus::EXPIRED,
                                        'decided_at' => now(),
                                        'note' => 'Automatically expired after 24 hours',
                                        'decision_by' => null,
                                    ])->save();
                                    $record->recordHistory($previous, OutPassStatus::EXPIRED, 'Automatically expired');
                                    $failed++;
                                    $errors[] = "Out-pass #{$record->id} has expired";
                                    continue;
                                }

                                try {
                                    $previous = $record->status;
                                    $wasEmergency = $record->reason === OutPassType::EMERGENCY_EXIT;
                                    $note = $data['note'] ?? 'Bulk approved by Rector';
                                    if ($wasEmergency) {
                                        $note .= ' • Emergency Exit converted to Approved Leave';
                                    }

                                    $record->forceFill([
                                        'status' => OutPassStatus::APPROVED,
                                        'decided_at' => now(),
                                        'note' => $note,
                                        'decision_by' => $user->id,
                                        'reason' => $wasEmergency ? OutPassType::LEAVE : $record->reason,
                                    ])->save();
                                    $record->recordHistory($previous, OutPassStatus::APPROVED, $note, actorId: $user->id);
                                    $approved++;
                                } catch (\Exception $e) {
                                    $failed++;
                                    $errors[] = "Out-pass #{$record->id}: {$e->getMessage()}";
                                }
                            }

                            if ($approved > 0) {
                                Notification::make()
                                    ->success()
                                    ->title('Bulk Approval Complete')
                                    ->body("Approved {$approved} out-pass(es)" . ($failed > 0 ? ", {$failed} failed" : ''))
                                    ->send();
                            } else {
                                Notification::make()
                                    ->warning()
                                    ->title('Bulk Approval Failed')
                                    ->body('No out-passes were approved. ' . implode(', ', $errors))
                                    ->send();
                            }
                        }),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            HistoriesRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListOutPasses::route('/'),
            'view' => Pages\ViewOutPass::route('/{record}'),
        ];
    }

    public static function canAccess(): bool
    {
        $user = Auth::user();
        return $user && $user->hasRole('Rector');
    }
}

