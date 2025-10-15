<x-filament-panels::page.simple>
    @if (filament()->hasLogin())
        <x-slot name="heading">
            {{ __('Sign in to') }} {{ filament()->getBrandName() }}
        </x-slot>

        <x-slot name="subheading">
            @if (!$otpSent)
                <p class="text-sm text-gray-600 dark:text-gray-400">
                    Enter your registered phone number to receive an OTP
                </p>
            @else
                <div class="space-y-2">
                    <p class="text-sm font-medium text-gray-900 dark:text-gray-100">
                        OTP sent to {{ $phone }}
                    </p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">
                        Enter the 6-digit code we sent to your phone
                    </p>
                </div>
            @endif
        </x-slot>

        <form wire:submit="authenticate">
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

                    <div class="flex items-center justify-between text-sm mt-4">
                        <button
                            type="button"
                            wire:click="resendOtp"
                            class="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
                        >
                            Resend OTP
                        </button>

                        <button
                            type="button"
                            wire:click="changePhone"
                            class="text-gray-600 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                        >
                            Change Phone
                        </button>
                    </div>
                @endif
            </div>
        </form>

        @if ($otpSent)
            <div class="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div class="flex items-start">
                    <svg class="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path>
                    </svg>
                    <div class="text-sm text-blue-800 dark:text-blue-200">
                        <p class="font-medium">OTP will expire in 5 minutes</p>
                        <p class="mt-1 text-blue-700 dark:text-blue-300">Didn't receive the code? Click "Resend OTP" to get a new one.</p>
                    </div>
                </div>
            </div>
        @endif

        <div class="mt-6 text-center">
            <p class="text-xs text-gray-500 dark:text-gray-400">
                Secure OTP-based authentication
            </p>
        </div>
    @endif
</x-filament-panels::page.simple>

