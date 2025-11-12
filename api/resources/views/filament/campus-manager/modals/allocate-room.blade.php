<!-- Student Info Header -->
<div class="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 rounded-lg p-4 mb-6 border border-blue-200 dark:border-blue-800">
    <div class="flex items-center gap-3">
        <div class="flex-shrink-0">
            <x-filament::avatar
                src="{{ $student->user->avatar_url ?? null }}"
                name="{{ $student->user->name }}"
                size="md"
            />
        </div>
        <div class="flex-1 min-w-0">
            <h4 class="text-lg font-semibold text-gray-900 dark:text-white">
                {{ $student->user->name }}
            </h4>
            <p class="text-sm text-gray-600 dark:text-gray-400">
                Student UID: <code class="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-xs">{{ $student->student_uid }}</code>
            </p>
            @if($student->roll_no)
                <p class="text-sm text-gray-600 dark:text-gray-400">
                    Roll No: {{ $student->roll_no }}
                </p>
            @endif
        </div>
        <div class="flex-shrink-0">
            @php
                $user = $student->user;
                $statusColor = match($user->status ?? 'Inactive') {
                    'Active' => 'success',
                    default => 'gray'
                };
            @endphp
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-{{ $statusColor }}-100 text-{{ $statusColor }}-800 dark:bg-{{ $statusColor }}-900/30 dark:text-{{ $statusColor }}-400">
                {{ $user->status ?? 'Inactive' }}
            </span>
        </div>
    </div>
</div>

@if($availableRooms->isEmpty())
    <!-- No Available Rooms -->
    <div class="text-center py-12">
        <x-filament::icon
            icon="heroicon-o-home"
            class="mx-auto h-16 w-16 text-gray-400 mb-4"
        />
        <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No rooms with available beds
        </h3>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
            All rooms are currently fully occupied or have no available beds.
        </p>
        <div class="text-xs text-gray-400 dark:text-gray-500">
            <p>Try:</p>
            <ul class="list-disc list-inside mt-1 space-y-1">
                <li>Creating new rooms or beds in the Rooms section</li>
                <li>Deallocating students from existing rooms</li>
                <li>Checking room maintenance status</li>
            </ul>
        </div>
    </div>
@else
    <!-- Room Selection Grid -->
    <div class="space-y-4">
        <div>
            <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-3">
                Available Rooms ({{ $availableRooms->count() }})
            </h4>

            <div class="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto">
                @foreach($availableRooms as $room)
                    <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-blue-300 dark:hover:border-blue-600 transition-colors cursor-pointer"
                         wire:click="$set('selectedRoom', '{{ $room['id'] }}')">
                        <div class="flex items-center justify-between">
                            <div>
                                <h5 class="font-medium text-gray-900 dark:text-white">
                                    Room {{ \App\Models\Room::find($room['id'])->number }}
                                </h5>
                                <p class="text-sm text-gray-600 dark:text-gray-400">
                                    {{ $room['hostel'] }}
                                </p>
                            </div>
                            <div class="text-right">
                                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                    {{ count($room['beds']) }} beds available
                                </span>
                            </div>
                        </div>

                        <!-- Bed Preview -->
                        <div class="mt-3 flex flex-wrap gap-1">
                            @foreach(array_slice($room['beds'], 0, 6) as $bed)
                                <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 border border-green-200 dark:border-green-800">
                                    {{ $bed['code'] }}
                                </span>
                            @endforeach
                            @if(count($room['beds']) > 6)
                                <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                    +{{ count($room['beds']) - 6 }} more
                                </span>
                            @endif
                        </div>
                    </div>
                @endforeach
            </div>
        </div>

        <!-- Selected Room Details -->
        @if(isset($selectedRoom) && $selectedRoom)
            @php
                $selectedRoomData = $availableRooms->firstWhere('id', $selectedRoom);
                $room = \App\Models\Room::find($selectedRoom);
            @endphp

            <div class="border-2 border-blue-200 dark:border-blue-700 rounded-lg p-4 bg-blue-50/50 dark:bg-blue-950/20">
                <h4 class="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <x-filament::icon icon="heroicon-o-check-circle" class="h-5 w-5 text-blue-600" />
                    Selected: Room {{ $room->number }}
                </h4>

                <div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                    @foreach($selectedRoomData['beds'] as $bed)
                        <button
                            type="button"
                            class="bed-option p-2 rounded border-2 border-gray-200 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors text-center"
                            wire:click="$set('selectedBed', '{{ $bed['id'] }}')"
                            :class="{ 'border-blue-500 bg-blue-50 dark:bg-blue-950/50': selectedBed == '{{ $bed['id'] }}' }"
                        >
                            <div class="font-medium text-sm">{{ $bed['code'] }}</div>
                            <div class="text-xs text-green-600 dark:text-green-400">Available</div>
                        </button>
                    @endforeach
                </div>

                <div class="text-xs text-gray-600 dark:text-gray-400">
                    <p><strong>Hostel:</strong> {{ $selectedRoomData['hostel'] }}</p>
                    <p><strong>Available Beds:</strong> {{ count($selectedRoomData['beds']) }}</p>
                </div>
            </div>
        @endif
    </div>
@endif

<script>
document.addEventListener('livewire:init', () => {
    // Add visual feedback for bed selection
    document.addEventListener('click', (e) => {
        if (e.target.closest('.bed-option')) {
            // Remove previous selection
            document.querySelectorAll('.bed-option').forEach(btn => {
                btn.classList.remove('border-blue-500', 'bg-blue-50', 'dark:bg-blue-950/50');
            });
            // Add selection to clicked button
            e.target.closest('.bed-option').classList.add('border-blue-500', 'bg-blue-50', 'dark:bg-blue-950/50');
        }
    });
});
</script>

