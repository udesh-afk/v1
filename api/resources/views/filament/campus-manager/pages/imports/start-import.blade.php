<x-filament-panels::page>
    <div class="max-w-3xl mx-auto">
        {{ $this->form }}

        <x-filament::button class="mt-4" wire:click="submit">
            Run Dry-Run
        </x-filament::button>
    </div>
</x-filament-panels::page>
