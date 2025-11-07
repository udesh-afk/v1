<x-filament-panels::page>
    <div class="space-y-6">
        <!-- Report Generation Form -->
        <x-filament::section>
            <x-slot name="heading">
                Generate New Report
            </x-slot>
            
            <x-slot name="description">
                Select a report type and date range to generate a CSV report.
            </x-slot>
            
            <form wire:submit="generateReport" class="space-y-6">
                {{ $this->form }}
                
                <div class="mt-6">
                    <x-filament::button type="submit" color="primary">
                        <x-heroicon-o-document-plus class="w-5 h-5 mr-2" />
                        Generate Report
                    </x-filament::button>
                </div>
            </form>
        </x-filament::section>
        
        <!-- Recent Reports -->
        <x-filament::section>
            <x-slot name="heading">
                Recent Reports
            </x-slot>
            
            <x-slot name="description">
                Your recently generated reports.
            </x-slot>
            
            <div class="space-y-4">
                @forelse($this->getReports() as $report)
                    <div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div class="flex-1">
                            <h3 class="font-medium text-gray-900 dark:text-white">
                                {{ ucfirst(str_replace('_', ' ', $report->name)) }}
                            </h3>
                            <p class="text-sm text-gray-500 dark:text-gray-400">
                                Generated {{ \Carbon\Carbon::parse($report->created_at)->diffForHumans() }}
                            </p>
                            <p class="text-sm text-gray-500 dark:text-gray-400">
                                Status: 
                                <span class="font-medium 
                                    @if($report->status === 'done') text-green-600
                                    @elseif($report->status === 'failed') text-red-600
                                    @elseif($report->status === 'running') text-blue-600
                                    @else text-yellow-600
                                    @endif">
                                    {{ ucfirst($report->status) }}
                                </span>
                            </p>
                        </div>
                        
                        <div class="flex items-center space-x-2">
                            @if($report->status === 'done' && $report->storage_path)
                                <a href="{{ route('admin.reports.download', $report->id) }}" 
                                   class="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                    </svg>
                                    Download
                                </a>
                            @elseif($report->status === 'failed')
                                <span class="text-sm text-red-600">
                                    {{ $report->error }}
                                </span>
                            @else
                                <span class="text-sm text-gray-500">
                                    {{ ucfirst($report->status) }}...
                                </span>
                            @endif
                        </div>
                    </div>
                @empty
                    <p class="text-gray-500 dark:text-gray-400">No reports generated yet.</p>
                @endforelse
            </div>
        </x-filament::section>
    </div>
</x-filament-panels::page>