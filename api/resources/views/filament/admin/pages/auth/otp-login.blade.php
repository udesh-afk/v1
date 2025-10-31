<x-filament-panels::page.simple>
    <div class="fi-simple-main-ctn flex min-h-full flex-col items-center justify-center py-12 sm:px-6 lg:px-8">
        <div class="w-full max-w-md space-y-8">
            <div>
                <h2 class="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                    {{ __('filament-panels::pages/auth/login.form.heading') }}
                </h2>
                <p class="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                    {{ __('filament-panels::pages/auth/login.form.subheading') }}
                </p>
            </div>

            <x-filament-panels::form wire:submit="authenticate">
                {{ $this->form }}

                <div class="mt-6">
                    @if (!$otpSent)
                        {{ $this->getSendOtpAction() }}
                    @else
                        <div class="space-y-4">
                            {{ $this->getVerifyOtpAction() }}
                            
                            <div class="flex justify-between">
                                {{ $this->getResendOtpAction() }}
                                {{ $this->getChangePhoneAction() }}
                            </div>
                        </div>
                    @endif
                </div>
            </x-filament-panels::form>
        </div>
    </div>
</x-filament-panels::page.simple>
