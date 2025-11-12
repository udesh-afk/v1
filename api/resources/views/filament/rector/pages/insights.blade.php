<x-filament::page>
    <div
        x-data
        x-init="
            document.addEventListener('keydown', (event) => {
                if (event.key === 'PrintScreen' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'p')) {
                    event.preventDefault();
                    event.stopPropagation();
                    if (window.Livewire) {
                        window.Livewire.dispatch('rector-insights:screenshot-attempt');
                    }
                }
            }, { passive: false });
        "
    >
        <div class="grid gap-6">
            <x-filament::section
                heading="Approvals Health"
                description="Snapshot of the Rector queue across the last 24 hours"
                icon="heroicon-o-queue-list"
            >
                <dl class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div class="rounded-lg bg-primary-500/10 p-4 text-primary-700 dark:text-primary-300">
                        <dt class="text-sm font-medium">Pending decisions</dt>
                        <dd class="mt-1 text-2xl font-semibold">
                            {{ number_format($stats['pending_total'] ?? 0) }}
                        </dd>
                        <p class="mt-2 text-xs text-primary-700/70 dark:text-primary-200/70">
                            Includes {{ number_format($stats['pending_overnight'] ?? 0) }} overnight requests.
                        </p>
                    </div>
                    <div class="rounded-lg bg-warning-500/10 p-4 text-warning-700 dark:text-warning-300">
                        <dt class="text-sm font-medium">Emergency exits awaiting review</dt>
                        <dd class="mt-1 text-2xl font-semibold">
                            {{ number_format($stats['emergency_pending'] ?? 0) }}
                        </dd>
                        <p class="mt-2 text-xs text-warning-700/70 dark:text-warning-200/70">
                            Convert to leave within 24 hours; auto-expire thereafter.
                        </p>
                    </div>
                    <div class="rounded-lg bg-success-500/10 p-4 text-success-700 dark:text-success-300">
                        <dt class="text-sm font-medium">Median approval turnaround</dt>
                        <dd class="mt-1 text-2xl font-semibold">
                            {{ number_format($stats['median_approval_hours'] ?? 0, 1) }}h
                        </dd>
                        <p class="mt-2 text-xs text-success-700/70 dark:text-success-200/70">
                            Across {{ number_format($stats['approved_last_7d'] ?? 0) }} approvals in the last 7 days.
                        </p>
                    </div>
                    <div class="rounded-lg bg-danger-500/10 p-4 text-danger-700 dark:text-danger-300">
                        <dt class="text-sm font-medium">Auto-expired in last 24h</dt>
                        <dd class="mt-1 text-2xl font-semibold">
                            {{ number_format($stats['auto_expired_last_24h'] ?? 0) }}
                        </dd>
                        <p class="mt-2 text-xs text-danger-700/70 dark:text-danger-200/70">
                            Review queue cadence to prevent automatic expirations.
                        </p>
                    </div>
                    <div class="rounded-lg bg-slate-500/10 p-4 text-slate-700 dark:text-slate-200">
                        <dt class="text-sm font-medium">PII reveals (last 7 days)</dt>
                        <dd class="mt-1 text-2xl font-semibold">
                            {{ number_format($stats['pii_reveals_last_7d'] ?? 0) }}
                        </dd>
                        <p class="mt-2 text-xs text-slate-600/70 dark:text-slate-300/70">
                            Logged and audited against step-up verification.
                        </p>
                    </div>
                </dl>
            </x-filament::section>

            <div class="grid gap-6 lg:grid-cols-3">
                <x-filament::section
                    heading="Approvals Inbox — Critical Queue"
                    description="Pinned out-pass requests ordered by urgency"
                    icon="heroicon-o-bolt"
                    class="lg:col-span-2"
                >
                    <div class="space-y-4">
                        @forelse ($criticalOutPasses as $record)
                            <div
                                class="rounded-xl border border-gray-200 bg-white/90 p-4 shadow-sm transition hover:border-primary-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-900/70"
                                data-sensitive
                            >
                                <div class="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p class="text-sm font-semibold text-gray-900 dark:text-gray-200">
                                            {{ $record['student_name'] }}
                                        </p>
                                        <p class="text-xs text-gray-500 dark:text-gray-400">
                                            Hostel: {{ $record['hostel'] }} · Reason: {{ $record['reason'] }}
                                        </p>
                                    </div>
                                    <span
                                        @class([
                                            'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium',
                                            'bg-warning-100 text-warning-800 dark:bg-warning-500/20 dark:text-warning-200' => $record['status'] === 'Pending',
                                            'bg-danger-100 text-danger-800 dark:bg-danger-500/20 dark:text-danger-200' => $record['reason'] === 'Emergency Exit',
                                            'bg-success-100 text-success-800 dark:bg-success-500/20 dark:text-success-200' => $record['status'] === 'Approved',
                                        ])
                                    >
                                        <x-filament::icon
                                            icon="heroicon-m-exclamation-circle"
                                            class="h-4 w-4"
                                        />
                                        {{ $record['status'] }}
                                    </span>
                                </div>
                                <div class="mt-3 grid gap-2 text-xs text-gray-500 dark:text-gray-400 sm:grid-cols-2">
                                    <p>Requested: {{ $record['requested_at'] ?? '—' }}</p>
                                    <p>Elapsed: {{ $record['elapsed_hours'] ?? '0' }}h • Expected back: {{ $record['expected_in'] ?? '—' }}</p>
                                </div>
                                <div class="mt-4 flex flex-wrap items-center gap-2 text-xs">
                                    <span class="inline-flex items-center gap-1 rounded-full bg-gray-200/70 px-2 py-1 text-gray-700 dark:bg-gray-700/70 dark:text-gray-200">
                                        Student ID #{{ $record['student_id'] }}
                                    </span>
                                    @if ($record['overnight'])
                                        <span class="inline-flex items-center gap-1 rounded-full bg-indigo-200/70 px-2 py-1 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                                            Overnight
                                        </span>
                                    @endif
                                </div>
                            </div>
                        @empty
                            <div class="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                Queue looks clear. Pending requests will appear here automatically.
                            </div>
                        @endforelse
                    </div>
                </x-filament::section>

                <x-filament::section
                    heading="Audit — PII Reveals"
                    description="Latest tap-to-reveal events across Rector panel"
                    icon="heroicon-o-shield-exclamation"
                    class="lg:col-span-1"
                >
                    <div class="space-y-3">
                        @forelse ($recentPiiLogs as $log)
                            <div class="rounded-lg border border-gray-200 p-3 text-xs dark:border-gray-700">
                                <p class="font-medium text-gray-900 dark:text-gray-100">
                                    {{ $log['pii_type'] }} &middot; {{ $log['student_uid'] }}
                                </p>
                                <p class="mt-1 text-gray-500 dark:text-gray-400">
                                    {{ $log['revealed_by'] }} &middot; {{ $log['revealed_at'] }}
                                </p>
                            </div>
                        @empty
                            <p class="text-sm text-gray-500 dark:text-gray-400">
                                No PII reveal activity recorded in the last few days.
                            </p>
                        @endforelse
                    </div>
                    <div class="mt-4 text-xs text-gray-500 dark:text-gray-400">
                        All reveals require step-up OTP; screenshot attempts are recorded in the audit log.
                    </div>
                </x-filament::section>
            </div>

            <x-filament::section
                heading="Tap-to-Reveal Sensitive Data"
                description="Step-up OTP required. Actions are fully audited."
                icon="heroicon-o-lock-closed"
            >
                <div class="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/50">
                    <div>
                        <p class="text-sm font-medium text-gray-900 dark:text-gray-100">
                            Step-up status:
                            @if ($otpVerified)
                                <span class="inline-flex items-center gap-1 rounded-full bg-success-100 px-2 py-1 text-xs font-semibold text-success-700 dark:bg-success-500/20 dark:text-success-200">
                                    Verified
                                </span>
                            @else
                                <span class="inline-flex items-center gap-1 rounded-full bg-danger-100 px-2 py-1 text-xs font-semibold text-danger-700 dark:bg-danger-500/20 dark:text-danger-200">
                                    Verification required
                                </span>
                            @endif
                        </p>
                        <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            OTP tokens expire in 10 minutes. Request a fresh code if the timer lapses.
                        </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-3">
                        <x-filament::button
                            color="gray"
                            wire:click="requestSensitiveStepUp"
                        >
                            Request OTP
                        </x-filament::button>
                        <form
                            wire:submit.prevent="verifySensitiveStepUp"
                            class="flex items-center gap-2"
                        >
                            <x-filament::input
                                type="text"
                                inputmode="numeric"
                                maxlength="6"
                                class="w-24"
                                placeholder="123456"
                                wire:model.defer="sensitiveOtpCode"
                            />
                            <x-filament::button type="submit">
                                Verify
                            </x-filiment::button>
                        </form>
                    </div>
                </div>

                <div class="mt-6 grid gap-6 md:grid-cols-2">
                    @foreach ($criticalOutPasses as $record)
                        <div class="rounded-xl border border-gray-200/70 bg-white/90 p-4 shadow-sm dark:border-gray-700/70 dark:bg-gray-900/70" data-sensitive>
                            <div class="flex items-center justify-between gap-3">
                                <div>
                                    <p class="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                        {{ $record['student_name'] }}
                                    </p>
                                    <p class="text-xs text-gray-500 dark:text-gray-400">
                                        Hostel {{ $record['hostel'] }} · Reason {{ $record['reason'] }}
                                    </p>
                                </div>
                                <span class="text-xs text-gray-400 dark:text-gray-500">
                                    Student #{{ $record['student_id'] }}
                                </span>
                            </div>

                            <div class="mt-4 space-y-3 text-xs">
                                <div class="flex items-center justify-between">
                                    <span class="font-medium text-gray-600 dark:text-gray-400">Phone</span>
                                    <div class="text-right">
                                        @php
                                            $phoneReveal = data_get($piiRevealState, "{$record['student_id']}.phone");
                                        @endphp
                                        @if ($phoneReveal)
                                            <code class="reveal-mask block rounded bg-gray-900/80 px-2 py-1 text-sm text-emerald-200 dark:bg-gray-800/90">
                                                {{ $phoneReveal['value'] }}
                                            </code>
                                            <button
                                                type="button"
                                                class="mt-1 text-[10px] font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                                wire:click="hidePii({{ $record['student_id'] }}, 'phone')"
                                            >
                                                Hide
                                            </button>
                                        @else
                                            <span class="reveal-mask block rounded bg-gray-200 px-2 py-1 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                {{ $record['student_phone_masked'] }}
                                            </span>
                                            <x-filament::link
                                                color="primary"
                                                size="sm"
                                                class="mt-1 inline-flex text-[10px]"
                                                wire:click="revealPii({{ $record['student_id'] }}, 'phone')"
                                            >
                                                Reveal
                                            </x-filament::link>
                                        @endif
                                    </div>
                                </div>
                                <div class="flex items-start justify-between gap-4">
                                    <span class="font-medium text-gray-600 dark:text-gray-400">Guardian</span>
                                    <div class="flex-1 text-right">
                                        @php
                                            $guardianReveal = data_get($piiRevealState, "{$record['student_id']}.guardian");
                                        @endphp
                                        @if ($guardianReveal)
                                            <pre class="reveal-mask overflow-hidden rounded bg-gray-900/80 p-2 text-[11px] text-amber-200 dark:bg-gray-800/90">{{ $guardianReveal['value'] }}</pre>
                                            <button
                                                type="button"
                                                class="mt-1 text-[10px] font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                                wire:click="hidePii({{ $record['student_id'] }}, 'guardian')"
                                            >
                                                Hide
                                            </button>
                                        @else
                                            <span class="reveal-mask block rounded bg-gray-200 px-2 py-1 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                Tap to reveal
                                            </span>
                                            <x-filament::link
                                                color="primary"
                                                size="sm"
                                                class="mt-1 inline-flex text-[10px]"
                                                wire:click="revealPii({{ $record['student_id'] }}, 'guardian')"
                                            >
                                                Reveal
                                            </x-filament::link>
                                        @endif
                                    </div>
                                </div>
                                <div class="flex items-start justify-between gap-4">
                                    <span class="font-medium text-gray-600 dark:text-gray-400">Medical</span>
                                    <div class="flex-1 text-right">
                                        @php
                                            $medicalReveal = data_get($piiRevealState, "{$record['student_id']}.medical");
                                        @endphp
                                        @if ($medicalReveal)
                                            <pre class="reveal-mask overflow-hidden rounded bg-gray-900/80 p-2 text-[11px] text-rose-200 dark:bg-gray-800/90">{{ $medicalReveal['value'] }}</pre>
                                            <button
                                                type="button"
                                                class="mt-1 text-[10px] font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                                wire:click="hidePii({{ $record['student_id'] }}, 'medical')"
                                            >
                                                Hide
                                            </button>
                                        @else
                                            <span class="reveal-mask block rounded bg-gray-200 px-2 py-1 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                                Tap to reveal
                                            </span>
                                            <x-filament::link
                                                color="primary"
                                                size="sm"
                                                class="mt-1 inline-flex text-[10px]"
                                                wire:click="revealPii({{ $record['student_id'] }}, 'medical')"
                                            >
                                                Reveal
                                            </x-filament::link>
                                        @endif
                                    </div>
                                </div>
                            </div>
                        </div>
                    @endforeach
                </div>
            </x-filament::section>
        </div>
    </div>

    <style>
        [data-sensitive] .reveal-mask {
            filter: blur(6px);
            transition: filter 0.2s ease, opacity 0.2s ease;
        }

        [data-sensitive] .reveal-mask:hover {
            filter: blur(4px);
        }
    </style>

    <script>
        document.addEventListener('livewire:init', () => {
            if (!window.Livewire) {
                return;
            }

            window.Livewire.on('rector-insights:blur-sensitive', () => {
                document
                    .querySelectorAll('[data-sensitive] .reveal-mask')
                    .forEach((node) => {
                        node.style.filter = 'blur(10px)';
                    });
            });
        });
    </script>
</x-filament::page>


