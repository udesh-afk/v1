<x-filament-panels::page>
    <div class="grid gap-6">
        <div class="space-y-6">
@if(property_exists($this, 'wizardForm') && $this->wizardForm)
            {{ $this->wizardForm }}
@else
@foreach($this->getForms() as $form)
                {{ $form }}
@endforeach
@endif
        </div>
    </div>
</x-filament-panels::page>

