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

                <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    @php $checks = $record->ready_checks ?? []; @endphp
                    <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <p class="text-sm text-gray-500">Rector Provisioned</p>
                        <p class="mt-1 text-base font-medium">
                            <x-filament::badge color="{{ ($checks['rector_present'] ?? false) ? 'success' : 'gray' }}">
                                {{ ($checks['rector_present'] ?? false) ? 'Yes' : 'Pending' }}
                            </x-filament::badge>
                        </p>
                    </div>
                    <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <p class="text-sm text-gray-500">Campus Manager Provisioned</p>
                        <p class="mt-1 text-base font-medium">
                            <x-filament::badge color="{{ ($checks['campus_manager_present'] ?? false) ? 'success' : 'gray' }}">
                                {{ ($checks['campus_manager_present'] ?? false) ? 'Yes' : 'Pending' }}
                            </x-filament::badge>
                        </p>
                    </div>
                    <div class="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <p class="text-sm text-gray-500">Hostel Configured</p>
                        <p class="mt-1 text-base font-medium">
                            <x-filament::badge color="{{ ($checks['hostel_configured'] ?? false) ? 'success' : 'gray' }}">
                                {{ ($checks['hostel_configured'] ?? false) ? 'Yes' : 'Pending' }}
                            </x-filament::badge>
                        </p>
                    </div>
                </div>

                @if ($record->summary)
                    <div class="mt-6 rounded-lg border border-primary-100 bg-primary-50 p-4 text-sm text-primary-900">
                        <p class="font-semibold">Provisioned Successfully</p>
                        <p class="mt-1">Tenant <span class="font-medium">{{ $record->summary['tenant']['name'] ?? '' }}</span> with campus <span class="font-medium">{{ $record->summary['campus']['name'] ?? '' }}</span> and hostel <span class="font-medium">{{ $record->summary['hostel']['name'] ?? '' }}</span> is ready.</p>
                        <p class="mt-2">Next steps: upload student data via Imports → Upload CSV.</p>
                    </div>
                @endif
            </div>
        @endif

        <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-6">
                {{ $this->tenantForm }}
                {{ $this->campusForm }}
            </div>
            <div class="space-y-6">
                {{ $this->hostelForm }}
                {{ $this->staffForm }}
            </div>
        </div>
    </div>
</x-filament-panels::page>

