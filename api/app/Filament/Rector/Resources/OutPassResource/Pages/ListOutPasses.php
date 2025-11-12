<?php

namespace App\Filament\Rector\Resources\OutPassResource\Pages;

use App\Filament\Rector\Resources\OutPassResource;
use App\Services\StepUpOtpService;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Facades\Auth;
use Filament\Notifications\Notification;

class ListOutPasses extends ListRecords
{
    protected static string $resource = OutPassResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('request_otp')
                ->label('Request OTP')
                ->icon('heroicon-o-shield-check')
                ->color('warning')
                ->requiresConfirmation()
                ->modalHeading('Request Step-Up OTP')
                ->modalDescription('An OTP will be sent to your registered phone number. This OTP is required for approving out-passes.')
                ->action(function (StepUpOtpService $stepUpOtpService): void {
                    $user = Auth::user();
                    try {
                        $stepUpOtpService->startOtp($user, StepUpOtpService::PURPOSE_RECTOR_APPROVAL, 'sms');
                        Notification::make()
                            ->success()
                            ->title('OTP Sent')
                            ->body('OTP has been sent to your phone. Please verify it before approving out-passes.')
                            ->send();
                    } catch (\Exception $e) {
                        Notification::make()
                            ->danger()
                            ->title('Failed to Send OTP')
                            ->body($e->getMessage())
                            ->send();
                    }
                }),
        ];
    }
}

