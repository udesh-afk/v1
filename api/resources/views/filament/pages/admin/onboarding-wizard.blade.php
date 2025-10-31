<x-filament-panels::page>
    <div class="grid gap-6">
        @if ($record = $this->wizardRecord)
            <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div class="flex items-center justify-between">
                    <div>
                        <h2 class="text-xl font-semibold text-gray-900">Wizard Status</h2>
                        <p class="text-sm text-gray-600">Last updated {{ optional($record->updated_at)->diffForHumans() }}</p>
                    </div>
                    <x-filament::badge color="{{ $record->status === 'completed' ? 'success' : 'gray' }}">
                        {{ ucfirst($record->status) }}
                    </x-filament::badge>
                </div>

                <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                    @php $checks = $record->ready_checks ?? []; @endphp
                    <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <p class="text-sm text-gray-500">Rector</p>
                        <p class="mt-1 text-base font-medium">
                            <x-filament::badge color="{{ ($checks['rector_present'] ?? false) ? 'success' : 'gray' }}">
                                {{ ($checks['rector_present'] ?? false) ? '✓' : '○' }}
                            </x-filament::badge>
                        </p>
                    </div>
                    <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <p class="text-sm text-gray-500">Campus Manager</p>
                        <p class="mt-1 text-base font-medium">
                            <x-filament::badge color="{{ ($checks['campus_manager_present'] ?? false) ? 'success' : 'gray' }}">
                                {{ ($checks['campus_manager_present'] ?? false) ? '✓' : '○' }}
                            </x-filament::badge>
                        </p>
                    </div>
                    <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <p class="text-sm text-gray-500">Hostel</p>
                        <p class="mt-1 text-base font-medium">
                            <x-filament::badge color="{{ ($checks['hostel_configured'] ?? false) ? 'success' : 'gray' }}">
                                {{ ($checks['hostel_configured'] ?? false) ? '✓' : '○' }}
                            </x-filament::badge>
                        </p>
                    </div>
                    <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <p class="text-sm text-gray-500">Staff</p>
                        <p class="mt-1 text-base font-medium">
                            <x-filament::badge color="{{ ($checks['staff_provisioned'] ?? false) ? 'success' : 'gray' }}">
                                {{ ($checks['staff_provisioned'] ?? false) ? '✓' : '○' }}
                            </x-filament::badge>
                        </p>
                    </div>
                </div>

                @if ($record->summary)
                    <div class="mt-6 rounded-lg border border-primary-100 bg-primary-50 p-4 text-sm text-primary-900">
                        <p class="font-semibold">Provisioned Successfully</p>
                        <p class="mt-1">
                            Tenant <span class="font-medium">{{ $record->summary['tenant']['name'] ?? '' }}</span>
                            with campus <span class="font-medium">{{ $record->summary['campus']['name'] ?? '' }}</span>
                            and hostel <span class="font-medium">{{ $record->summary['hostel']['name'] ?? '' }}</span>
                            @if(isset($record->summary['rooms_created']) && $record->summary['rooms_created'] > 0)
                                ({{ $record->summary['rooms_created'] }} rooms)
                            @endif
                            is ready.
                        </p>
                        <p class="mt-2">Next steps: upload student data via Imports → Upload CSV.</p>
                    </div>
                @endif
            </div>
        @endif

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

