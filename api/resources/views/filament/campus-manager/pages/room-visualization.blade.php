<x-filament-panels::page>
    <div class="space-y-6">
        <!-- Filters -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Filter by Hostel
                </label>
                <select
                    wire:model.live="selectedHostel"
                    class="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500"
                >
                    <option value="">All Hostels</option>
                    @foreach($this->getHostels() as $id => $name)
                        <option value="{{ $id }}">{{ $name }}</option>
                    @endforeach
                </select>
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Filter by Floor
                </label>
                <select
                    wire:model.live="selectedFloor"
                    class="w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    @if(!$selectedHostel) disabled @endif
                >
                    <option value="">All Floors</option>
                    @foreach($this->getFloors() as $floor)
                        <option value="{{ $floor }}">{{ $floor }}</option>
                    @endforeach
                </select>
            </div>
        </div>

        <!-- Room Visualization -->
        @if(empty($roomData))
            <div class="text-center py-12 text-gray-500 dark:text-gray-400">
                <x-filament::icon
                    icon="heroicon-o-home"
                    class="mx-auto h-12 w-12 text-gray-400 mb-4"
                />
                <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">No rooms found</h3>
                <p>Create rooms first in the Rooms section to see the visualization.</p>
            </div>
        @else
            @foreach($roomData as $hostelName => $floors)
                <div class="space-y-4">
                    <x-filament::section
                        :heading="$hostelName"
                        icon="heroicon-o-building-office"
                    >
                        @foreach($floors as $floor => $rooms)
                            <div class="space-y-3">
                                @if($floor)
                                    <h4 class="text-lg font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2">
                                        Floor {{ $floor }}
                                    </h4>
                                @else
                                    <h4 class="text-lg font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2">
                                        Ground Floor / No Floor Specified
                                    </h4>
                                @endif

                                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    @foreach($rooms as $room)
                                        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow">
                                            <div class="flex items-center justify-between mb-3">
                                                <h5 class="font-semibold text-gray-900 dark:text-white">
                                                    Room {{ $room['number'] }}
                                                </h5>
                                                <div class="flex items-center gap-2">
                                                    <span class="text-sm text-gray-500 dark:text-gray-400">
                                                        {{ $room['capacity'] }} beds
                                                    </span>
                                                    @if($room['is_active'])
                                                        <div class="h-2 w-2 bg-green-500 rounded-full" title="Active"></div>
                                                    @else
                                                        <div class="h-2 w-2 bg-gray-400 rounded-full" title="Inactive"></div>
                                                    @endif
                                                </div>
                                            </div>

                                            <!-- Bed Status Visualization -->
                                            <div class="grid grid-cols-2 gap-1 mb-3">
                                                @foreach($room['beds'] ?? [] as $bed)
                                                    <div class="bed-indicator
                                                        @if($bed['status'] === 'available') bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700
                                                        @elseif($bed['status'] === 'occupied') bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700
                                                        @elseif($bed['status'] === 'blocked') bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600
                                                        @else bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700
                                                        @endif
                                                        text-xs px-2 py-1 rounded border text-center font-medium">
                                                        {{ $bed['code'] }}
                                                    </div>
                                                @endforeach
                                            </div>

                                            <div class="space-y-1 text-xs">
                                                @php
                                                    $beds = collect($room['beds'] ?? []);
                                                    $available = $beds->where('status', 'available')->count();
                                                    $occupied = $beds->where('status', 'occupied')->count();
                                                    $blocked = $beds->where('status', 'blocked')->count();
                                                    $maintenance = $beds->where('status', 'maintenance')->count();
                                                @endphp

                                                <div class="flex justify-between">
                                                    <span class="text-green-600 dark:text-green-400">Available: {{ $available }}</span>
                                                    <span class="text-red-600 dark:text-red-400">Occupied: {{ $occupied }}</span>
                                                </div>
                                                @if($blocked > 0 || $maintenance > 0)
                                                    <div class="flex justify-between">
                                                        @if($blocked > 0)
                                                            <span class="text-gray-600 dark:text-gray-400">Blocked: {{ $blocked }}</span>
                                                        @endif
                                                        @if($maintenance > 0)
                                                            <span class="text-yellow-600 dark:text-yellow-400">Maintenance: {{ $maintenance }}</span>
                                                        @endif
                                                    </div>
                                                @endif
                                            </div>

                                            <!-- Room Type Badge -->
                                            @if(isset($room['room_type']) && $room['room_type'])
                                                <div class="mt-2">
                                                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                                        {{ ucfirst(str_replace('_', ' ', $room['room_type'])) }}
                                                    </span>
                                                </div>
                                            @endif

                                            <!-- Quick Stats -->
                                            <div class="mt-2 grid grid-cols-3 gap-1 text-xs">
                                                <div class="text-center">
                                                    <div class="font-medium text-gray-900 dark:text-white">{{ $available }}</div>
                                                    <div class="text-gray-500 dark:text-gray-400">Available</div>
                                                </div>
                                                <div class="text-center">
                                                    <div class="font-medium text-red-600 dark:text-red-400">{{ $occupied }}</div>
                                                    <div class="text-gray-500 dark:text-gray-400">Occupied</div>
                                                </div>
                                                <div class="text-center">
                                                    <div class="font-medium text-gray-600 dark:text-gray-400">{{ $blocked + $maintenance }}</div>
                                                    <div class="text-gray-500 dark:text-gray-400">Blocked</div>
                                                </div>
                                            </div>
                                        </div>
                                    @endforeach
                                </div>
                            </div>
                        @endforeach
                    </x-filament::section>
                </div>
            @endforeach
        @endif
    </div>

    <style>
        .bed-indicator {
            min-height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
        }

        .bed-indicator:hover {
            transform: scale(1.05);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
    </style>
</x-filament-panels::page>
