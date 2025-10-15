<x-filament-panels::page.simple>
    <x-filament-panels::form wire:submit="authenticate">
        {{ $this->form }}

        <div class="space-y-3 mt-6">
            @if (!$otpSent)
                <button
                    type="button"
                    wire:click="sendOtp"
                    class="fi-btn relative grid-flow-col items-center justify-center font-semibold outline-none transition duration-75 focus-visible:ring-2 rounded-lg fi-color-custom fi-btn-color-primary fi-color-primary fi-size-lg fi-btn-size-lg gap-1.5 px-3.5 py-2.5 text-sm inline-grid shadow-sm bg-custom-600 text-white hover:bg-custom-500 focus-visible:ring-custom-500/50 dark:bg-custom-500 dark:hover:bg-custom-400 dark:focus-visible:ring-custom-400/50 w-full"
                >
                    Send OTP
                </button>
            @else
                <x-filament::button
                    type="submit"
                    size="lg"
                    color="primary"
                    class="w-full"
                >
                    Verify & Login
                </x-filament::button>

                <button
                    type="button"
                    wire:click="resendOtp"
                    class="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 w-full text-center"
                >
                    Resend OTP
                </button>
            @endif
        </div>
    </x-filament-panels::form>

    <div class="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
        <p>College Management Panel - Phone/OTP Login</p>
        <p class="mt-2 text-xs">Development OTP: <strong>123456</strong></p>
    </div>
</x-filament-panels::page.simple>

